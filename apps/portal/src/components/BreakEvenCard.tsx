import { useCallback, useEffect, useState } from "react";
import { Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { novaHost } from "@/integrations/novahost/client";
import { cn } from "@/lib/utils";

interface SentTrade {
  ea_id: string;
  robot: string;
  pair: string;
  side: "BUY" | "SELL";
  last_at: string;
  accounts: number;
}

type Result = Record<
  "moved" | "safe" | "losing" | "failed" | "closed" | "unsupported" | "unreachable" | "off" | "not_reached",
  number
>;

const keyOf = (t: SentTrade) => `${t.ea_id}|${t.pair}|${t.side}`;
const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** What did not move, and why. Silence here would read as "everyone is safe". */
function explain(r: Result): string[] {
  return [
    r.safe && `${count(r.safe, "trade")} already at break-even or better`,
    r.losing && `${count(r.losing, "trade")} not in profit yet, left alone`,
    r.closed && `${count(r.closed, "account")} with this trade already closed`,
    r.off && `${count(r.off, "account")} with auto-trading off`,
    r.failed && `${count(r.failed, "trade")} refused by the broker`,
    r.unsupported && `${count(r.unsupported, "account")} on a connection that can't move stops`,
    r.unreachable && `${count(r.unreachable, "account")} could not be reached`,
    r.not_reached && `${r.not_reached} not reached in time. Press again to continue`,
  ].filter((line): line is string => Boolean(line));
}

/** The function's own sentence beats "non-2xx status code". */
async function call<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await novaHost.functions.invoke("mentor-breakeven", { body });
  if (error) {
    const sent = await (error as { context?: Response }).context?.json?.().catch(() => null);
    throw new Error(sent?.error || "Could not reach the server. Try again in a moment.");
  }
  return data as T;
}

/**
 * "Move SL to break-even" for trades already sent.
 *
 * One row per robot, symbol and side, because that is what a press acts on: a
 * broker does not say which signal a position came from. The press asks once
 * more, since it changes live trades on other people's accounts.
 */
export function BreakEvenCard({ refreshKey }: { refreshKey?: unknown }) {
  const [trades, setTrades] = useState<SentTrade[] | null>(null);
  const [error, setError] = useState("");
  const [asking, setAsking] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, Result | string>>({});

  const load = useCallback(async () => {
    setError("");
    try {
      setTrades((await call<{ trades: SentTrade[] }>({ action: "list" })).trades);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  const move = async (t: SentTrade) => {
    const key = keyOf(t);
    setAsking(null);
    setBusy(key);
    try {
      const r = await call<Result>({ action: "move", ea_id: t.ea_id, pair: t.pair, side: t.side });
      setResults((all) => ({ ...all, [key]: r }));
    } catch (e) {
      setResults((all) => ({ ...all, [key]: (e as Error).message }));
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border px-5 py-3.5">
        <CardTitle>Protect open trades</CardTitle>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={load} aria-label="Refresh sent trades">
          <RefreshCw className="h-3.5 w-3.5" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4 p-5">
        <p className="text-xs text-muted-foreground">
          Moves the stop loss to the entry price on every trade that is in profit. Losing trades and your
          users' own trades are left alone.
        </p>

        {error && <p className="text-xs text-destructive">{error}</p>}
        {!trades && !error && <p className="text-xs text-muted-foreground">Loading sent trades…</p>}
        {trades?.length === 0 && (
          <p className="text-sm text-muted-foreground">No automatic trades in the last 7 days.</p>
        )}

        <ul className="divide-y divide-border">
          {trades?.map((t) => {
            const key = keyOf(t);
            const result = results[key];
            return (
              <li key={key} className="space-y-2.5 py-3.5 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="min-w-0 truncate text-sm font-semibold">
                    {t.pair}{" "}
                    <span className={cn("text-xs", t.side === "BUY" ? "text-long" : "text-short")}>{t.side}</span>
                  </p>
                  <span className="shrink-0 text-xs text-muted-foreground">{count(t.accounts, "account")}</span>
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {t.robot} · last sent{" "}
                  {new Date(t.last_at).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </p>

                {asking === key ? (
                  <div className="space-y-2">
                    <p className="text-xs">
                      Move the stop on all open {t.pair} {t.side.toLowerCase()} trades from {t.robot}?
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button size="sm" onClick={() => move(t)}>Yes, move</Button>
                      <Button size="sm" variant="outline" onClick={() => setAsking(null)}>Cancel</Button>
                    </div>
                  </div>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    className="w-full gap-1.5"
                    disabled={busy !== null}
                    onClick={() => setAsking(key)}
                  >
                    {busy === key ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                    {busy === key ? "Moving stops…" : "Move SL to break-even"}
                  </Button>
                )}

                {result && (
                  <div className="text-xs text-muted-foreground" role="status">
                    {typeof result === "string" ? (
                      <p className="text-destructive">{result}</p>
                    ) : (
                      <>
                        <p className={cn("font-medium", result.moved > 0 ? "text-long" : "text-foreground")}>
                          {result.moved > 0 ? `${count(result.moved, "stop")} moved to break-even` : "No stops moved"}
                        </p>
                        {explain(result).map((line) => <p key={line}>{line}</p>)}
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <p className="text-xs text-muted-foreground">Spread, fees and slippage can still cause a small loss.</p>
      </CardContent>
    </Card>
  );
}
