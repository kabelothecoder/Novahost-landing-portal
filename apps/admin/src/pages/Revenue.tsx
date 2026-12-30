import { useMemo, useState } from "react";
import { ChevronRight, Download, RefreshCw, Search } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api, type PaypalPayment } from "@/lib/api";
import { date, money, monthLabel, percent } from "@/lib/format";
import { useAsync } from "@/hooks/use-async";
import { Empty, LoadError, Panel, Stat, TableSkeleton } from "@/components/primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/**
 * Turn the payments table into a CSV the same way it is displayed.
 *
 * Quotes every field: an email cannot contain a comma but a product label
 * could, and a spreadsheet that silently shifts a column is a worse outcome
 * than a slightly noisier file.
 */
function toCsv(rows: Array<Record<string, unknown>>, columns: string[]): string {
  const escape = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [
    columns.map(escape).join(","),
    ...rows.map((r) => columns.map((c) => escape(r[c])).join(",")),
  ].join("\n");
}

function downloadCsv(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

function PaypalTable({ rows }: { rows: PaypalPayment[] }) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Approved</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>PayPal email</TableHead>
            <TableHead>Product</TableHead>
            <TableHead className="text-right">Gross</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((p) => (
            <TableRow key={p.id}>
              <TableCell className="whitespace-nowrap text-muted-foreground">{date(p.createdAt)}</TableCell>
              <TableCell className="max-w-[240px] truncate font-medium">{p.email}</TableCell>
              <TableCell className="max-w-[240px] truncate text-muted-foreground">{p.paypalEmail}</TableCell>
              <TableCell>
                <Badge variant="secondary" className="whitespace-nowrap font-normal">{p.productLabel}</Badge>
              </TableCell>
              <TableCell className="text-right tabular-nums">${p.gross.toFixed(2)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function Revenue() {
  const { data, error, loading, reload } = useAsync(() => api.revenue(), []);
  const [query, setQuery] = useState("");

  const payments = data?.payments ?? [];
  const rev = data?.revenue;
  const pp = rev?.paypal;
  const since = pp?.since ? `since ${date(pp.since)}` : "in all";
  const earlier = data?.earlierPaypalPayments ?? [];
  const ppMonth = pp?.series.find((s) => s.month === new Date().toISOString().slice(0, 7));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return payments;
    return payments.filter(
      (p) =>
        (p.email ?? "").includes(q) ||
        (p.pfPaymentId ?? "").includes(q) ||
        p.productLabel.toLowerCase().includes(q),
    );
  }, [payments, query]);

  const series =
    rev?.series.map((s) => ({
      month: monthLabel(s.month),
      gross: Math.round(s.gross),
      net: Math.round(s.net),
    })) ?? [];

  if (error) return <LoadError error={error} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[70ch] text-[13px] text-muted-foreground">
          Approved PayPal sales {since}, in US dollars before PayPal fees. The count restarted when the
          new PayPal links went in.
        </p>
        <Button variant="outline" size="sm" onClick={reload} disabled={loading} className="gap-1.5">
          <RefreshCw className={loading ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"} />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat loading={loading} label="PayPal revenue" value={usd(pp?.grossTotal ?? 0)} hint={`Approved ${since}`} tone="good" />
        <Stat loading={loading} label="PayPal sales" value={String(pp?.paidCount ?? 0)} hint={`Approved ${since}`} />
        <Stat loading={loading} label="This month" value={usd(ppMonth?.gross ?? 0)} hint={`${ppMonth?.count ?? 0} sales`} />
        <Stat loading={loading} label="Average sale" value={usd(pp && pp.paidCount ? pp.grossTotal / pp.paidCount : 0)} />
      </div>

      <Panel
        title="PayPal payments"
        description={`Approved PayPal claims, in US dollars. ${rev?.paypal?.paidCount ?? 0} sold, $${(rev?.paypal?.grossTotal ?? 0).toFixed(2)} gross.`}
      >
        {loading ? (
          <TableSkeleton rows={3} cols={4} />
        ) : !data?.paypalPayments?.length ? (
          <Empty title="No approved PayPal payments" body="They appear here once a claim is approved." />
        ) : (
          <PaypalTable rows={data.paypalPayments} />
        )}
      </Panel>

      <details className="group">
        <summary className="flex min-h-11 cursor-pointer flex-wrap items-center gap-x-2 rounded-lg border border-border px-4 py-3 text-[13px]">
          <ChevronRight className="h-4 w-4 shrink-0 transition-transform group-open:rotate-90" />
          <span className="font-medium">Earlier sales</span>
          <span className="text-muted-foreground">
            {earlier.length} PayPal (${earlier.reduce((s, p) => s + p.gross, 0).toFixed(2)}) and {payments.length} PayFast (
            {money(rev?.grossTotal ?? 0)}). Kept for the record, not counted above.
          </span>
        </summary>
        <div className="mt-6 space-y-6">
          <Panel title="PayPal, before the new links">
            {!earlier.length ? <Empty title="No earlier PayPal payments" /> : <PaypalTable rows={earlier} />}
          </Panel>

          <Panel title="PayFast gross and net by month">
            {loading ? (
              <TableSkeleton rows={4} cols={1} />
            ) : series.length === 0 ? (
              <Empty title="No completed payments yet" />
            ) : (
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={series} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} className="stroke-border" />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      axisLine={false}
                      className="text-[11px]"
                      stroke="currentColor"
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      width={60}
                      className="text-[11px]"
                      stroke="currentColor"
                      tickFormatter={(v: number) => `R${v}`}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: 8,
                        fontSize: 12,
                        color: "hsl(var(--popover-foreground))",
                      }}
                      formatter={(v: number, name: string) => [money(v, true), name]}
                    />
                    <Line
                      type="monotone"
                      dataKey="gross"
                      name="Gross"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="net"
                      name="Net"
                      stroke="hsl(var(--success))"
                      strokeWidth={2}
                      strokeDasharray="4 3"
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </Panel>

          <Panel title="PayFast by product">
            {loading ? (
              <TableSkeleton rows={3} cols={4} />
            ) : !rev?.byProduct.length ? (
              <Empty title="Nothing sold yet" />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Sold</TableHead>
                    <TableHead className="text-right">Gross</TableHead>
                    <TableHead className="text-right">Share</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rev.byProduct.map((p) => (
                    <TableRow key={p.product}>
                      <TableCell className="font-medium">{p.label}</TableCell>
                      <TableCell className="text-right tabular-nums">{p.count}</TableCell>
                      <TableCell className="text-right tabular-nums">{money(p.gross)}</TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {rev.grossTotal > 0 ? percent(p.gross / rev.grossTotal) : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Panel>

          <Panel
            title="Every PayFast payment"
            description={`${filtered.length} of ${payments.length} shown.`}
            action={
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Email or payment id"
                    className="h-9 w-[200px] pl-8 text-[13px]"
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5"
                  disabled={!filtered.length}
                  onClick={() =>
                    downloadCsv(
                      `novahost-payments-${new Date().toISOString().slice(0, 10)}.csv`,
                      toCsv(
                        filtered.map((p) => ({
                          date: p.createdAt,
                          email: p.email,
                          product: p.productLabel,
                          gross: p.gross,
                          fee: p.fee,
                          net: p.net,
                          pf_payment_id: p.pfPaymentId,
                          status: p.status,
                        })),
                        ["date", "email", "product", "gross", "fee", "net", "pf_payment_id", "status"],
                      ),
                    )
                  }
                >
                  <Download className="h-3.5 w-3.5" />
                  CSV
                </Button>
              </div>
            }
          >
            {loading ? (
              <TableSkeleton rows={6} cols={6} />
            ) : !filtered.length ? (
              <Empty
                title={query ? "Nothing matches that search" : "No completed payments yet"}
                body={query ? undefined : "Live PayFast payments appear here as their ITNs arrive."}
              />
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Product</TableHead>
                      <TableHead className="text-right">Gross</TableHead>
                      <TableHead className="text-right">Fee</TableHead>
                      <TableHead className="text-right">Net</TableHead>
                      <TableHead>PayFast id</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="whitespace-nowrap text-muted-foreground">
                          {date(p.createdAt)}
                        </TableCell>
                        <TableCell className="max-w-[240px] truncate font-medium">
                          {p.email ?? "—"}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="whitespace-nowrap font-normal">
                            {p.productLabel}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums">{money(p.gross)}</TableCell>
                        <TableCell className="text-right tabular-nums text-muted-foreground">
                          &minus;{money(p.fee)}
                        </TableCell>
                        <TableCell className="text-right font-medium tabular-nums">
                          {money(p.net)}
                        </TableCell>
                        <TableCell className="font-mono text-[12px] text-muted-foreground">
                          {p.pfPaymentId ?? "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </Panel>
        </div>
      </details>
    </div>
  );
}
