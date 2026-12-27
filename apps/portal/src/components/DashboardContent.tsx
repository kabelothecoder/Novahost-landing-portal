import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, KeyRound, Zap } from "lucide-react";
import { LicenseChart } from "@/components/LicenseChart";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/contexts/AuthContext";
import { novaHost } from "@/integrations/novahost/client";
import { count, fetchAffiliateSummary, rand, type AffiliateSummary } from "@/lib/affiliate";
import { cn } from "@/lib/utils";

/** `get_dashboard_stats()`: every figure is counted from this mentor's own rows. */
interface Stats {
  active_licenses: number;
  keys_issued: number;
  /** Devices with a heartbeat inside 5 minutes. */
  live_fleet: number;
  devices_linked: number;
}

interface Trade {
  id: string;
  pair: string | null;
  side: string | null;
  created_at: string | null;
}

interface Key {
  id: string;
  license_key: string;
  status: string;
  created_at: string;
  username: string | null;
}

/** undefined while loading, null when the read failed. */
type Loaded<T> = T | null | undefined;

const ago = (iso: string | null) => {
  if (!iso) return "";
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));
  if (mins < 60) return `${mins}m ago`;
  if (mins < 48 * 60) return `${Math.round(mins / 60)}h ago`;
  return new Date(iso).toLocaleDateString("en-ZA", { day: "numeric", month: "short" });
};

const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
};

/*
 * Home answers a mentor's three questions on one screen: what have I earned,
 * are my robots running, and who has my keys.
 *
 * It no longer calls `validate-license`. That call registered the mentor's
 * browser as a device on their first key, taking a seat meant for the student
 * who holds it.
 */
export function DashboardContent() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Loaded<Stats>>();
  const [money, setMoney] = useState<Loaded<AffiliateSummary>>();
  const [trades, setTrades] = useState<Loaded<Trade[]>>();
  const [keys, setKeys] = useState<Loaded<Key[]>>();

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    /** Each panel loads and fails on its own, so one bad read never blanks the page. */
    async function into<T>(name: string, read: () => Promise<T>, set: (v: T | null) => void) {
      try {
        const value = await read();
        if (!cancelled) set(value);
      } catch (err) {
        console.error(`Dashboard: ${name} failed to load:`, err);
        if (!cancelled) set(null);
      }
    }

    const readStats = async () => {
      const { data, error } = await novaHost.rpc("get_dashboard_stats");
      if (error) throw error;
      return data as unknown as Stats;
    };

    const readTrades = async () => {
      const { data: eas, error } = await novaHost
        .from("expert_advisors")
        .select("id")
        .eq("user_id", user.id);
      if (error) throw error;
      if (!eas?.length) return [];
      const { data, error: sigErr } = await novaHost
        .from("signals")
        .select("id, pair, side, created_at")
        .in("ea_id", eas.map((e) => e.id))
        .order("created_at", { ascending: false })
        .limit(4);
      if (sigErr) throw sigErr;
      return data ?? [];
    };

    const readKeys = async () => {
      // `user_id` is not redundant with RLS: an admin account can read every
      // licence. Only the name is taken from `metadata`, which can hold a
      // multi-megabyte image.
      const { data, error } = await novaHost
        .from("licenses")
        .select("id, license_key, status, created_at, username:metadata->>username" as string)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(4);
      if (error) throw error;
      return (data ?? []) as unknown as Key[];
    };

    void into("stats", readStats, setStats);
    void into("commission", fetchAffiliateSummary, setMoney);
    void into("trades", readTrades, setTrades);
    void into("keys", readKeys, setKeys);

    const timer = setInterval(() => void into("stats", readStats, setStats), 30_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [user]);

  const name = String(user?.user_metadata?.displayName || user?.email?.split("@")[0] || "");
  const live = stats?.live_fleet ?? 0;
  const board = money?.scoreboard;
  const terms = money?.programme;
  // Commission is quoted only once an agreement is approved. Before that the
  // honest figure is what the mentor's keys have sold.
  const earning = money?.agreement?.status === "approved";
  const toNextTier =
    board && terms?.nextTierMin ? terms.nextTierMin - board.qualifyingKeysThisMonth : 0;

  return (
    <div className="mx-auto max-w-[1200px] space-y-4 md:space-y-5">
      <Card className="relative overflow-hidden p-5 md:p-8">
        <div aria-hidden="true" className="bg-visor absolute inset-x-0 top-0 h-[3px]" />
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <h2 className="truncate text-lg font-semibold md:text-xl">
                {greeting()}
                {name && `, ${name}`}
              </h2>
              {stats && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                    live > 0 ? "bg-success/15 text-success" : "bg-muted text-muted-foreground",
                  )}
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
                  {live > 0 ? `${count(live)} live now` : "No robots live right now"}
                </span>
              )}
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              {earning ? "Ready to withdraw" : "Your keys sold this month"}
            </p>
            <Figure
              value={
                money &&
                rand(
                  earning
                    ? (money.withdrawal?.available ?? money.scoreboard.earnedThisMonth)
                    : money.scoreboard.qualifyingRevenueThisMonth,
                )
              }
              className="text-4xl md:text-5xl"
            />
          </div>
          <div className="grid grid-cols-2 gap-2 md:flex">
            <Button asChild size="lg" className="bg-visor hover:brightness-110">
              <Link to="/generate">
                <KeyRound /> Create a key
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full">
              <Link to="/dispatcher/quick-trade">
                <Zap /> Send a trade
              </Link>
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 md:gap-5 lg:grid-cols-3">
        <Panel title="Money and sales" to="/affiliate" link="Commission">
          <div className="grid grid-cols-2 gap-4">
            <Metric label="Paid keys this month" value={board && count(board.qualifyingKeysThisMonth)} failed={money === null} />
            {earning ? (
              <Metric label="Earned this month" value={board && rand(board.earnedThisMonth)} failed={money === null} />
            ) : (
              <Metric label="Paid keys in total" value={board && count(board.qualifyingKeys)} failed={money === null} />
            )}
          </div>
          <p className="mt-5 text-sm text-muted-foreground">
            {money === null
              ? "Your sales could not be loaded. Refresh to try again."
              : money === undefined
                ? "Loading your sales…"
                : !earning
                  ? "Commission starts once your agreement is approved."
                  : toNextTier > 0
                    ? `${count(toNextTier)} more paid key${toNextTier === 1 ? "" : "s"} this month takes you to ${terms?.nextTierName} at ${Math.round((terms?.nextTierRate ?? 0) * 100)}%.`
                    : `You earn ${Math.round((terms?.rate ?? 0) * 100)}% on every paid key.`}
          </p>
        </Panel>

        <Panel title="Robots and trades" to="/dispatcher/quick-trade" link="Send a trade">
          <div className="grid grid-cols-2 gap-4">
            <Metric label="Live now" value={stats && count(stats.live_fleet)} failed={stats === null} />
            <Metric label="Phones linked" value={stats && count(stats.devices_linked)} failed={stats === null} />
          </div>
          <Rows
            rows={trades}
            empty="No trades sent yet."
            render={(t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <span className="truncate font-medium">{t.pair ?? "—"}</span>
                <span className="flex shrink-0 items-center gap-3">
                  <span
                    className={cn(
                      "text-xs font-semibold uppercase",
                      /buy/i.test(t.side ?? "") && "text-long",
                      /sell/i.test(t.side ?? "") && "text-short",
                    )}
                  >
                    {t.side}
                  </span>
                  <span className="tabular w-16 text-right text-xs text-muted-foreground">{ago(t.created_at)}</span>
                </span>
              </li>
            )}
          />
        </Panel>

        <Panel title="Keys and users" to="/dispatcher/licenses" link="All keys">
          <div className="grid grid-cols-2 gap-4">
            <Metric label="Keys created" value={stats && count(stats.keys_issued)} failed={stats === null} />
            <Metric label="Active" value={stats && count(stats.active_licenses)} failed={stats === null} />
          </div>
          <Rows
            rows={keys}
            empty="No keys yet. Create your first one."
            render={(k) => (
              <li key={k.id}>
                <Link
                  to={`/license-details/${k.license_key}`}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm hover:text-primary"
                >
                  <span className="truncate font-medium">{k.username || k.license_key}</span>
                  <span className="flex shrink-0 items-center gap-3">
                    {k.status.toLowerCase() !== "active" && (
                      <span className="text-xs capitalize text-muted-foreground">{k.status}</span>
                    )}
                    <span className="tabular w-16 text-right text-xs text-muted-foreground">{ago(k.created_at)}</span>
                  </span>
                </Link>
              </li>
            )}
          />
        </Panel>
      </div>

      <LicenseChart />
    </div>
  );
}

function Figure({ value, className }: { value: string | null | undefined; className?: string }) {
  if (value === undefined) return <Skeleton className="mt-2 h-10 w-40" />;
  return (
    <p className={cn("tabular mt-1 font-semibold tracking-tight", value === null && "text-muted-foreground", className)}>
      {value ?? "—"}
    </p>
  );
}

function Metric({ label, value, failed }: { label: string; value: string | null | undefined; failed: boolean }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-muted-foreground">{label}</p>
      <Figure value={failed ? null : (value ?? undefined)} className="text-2xl" />
    </div>
  );
}

function Panel({ title, to, link, children }: { title: string; to: string; link: string; children: React.ReactNode }) {
  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-[15px] font-semibold">{title}</h3>
        <Link to={to} className="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-primary hover:underline">
          {link} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      {children}
    </Card>
  );
}

function Rows<T>({ rows, empty, render }: { rows: Loaded<T[]>; empty: string; render: (row: T) => React.ReactNode }) {
  if (rows === undefined) return <Skeleton className="mt-4 h-32 w-full" />;
  if (!rows?.length) {
    return (
      <p className="mt-5 text-sm text-muted-foreground">
        {rows === null ? "This list could not be loaded. Refresh to try again." : empty}
      </p>
    );
  }
  return <ul className="mt-4 divide-y divide-border border-t border-border">{rows.map(render)}</ul>;
}
