import { useEffect, useState } from "react";
import { PartyPopper, TrendingUp, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { rand, type AffiliatePayout, type AffiliateSale } from "@/lib/affiliate";

const SEEN_SALES = "nh_money_seen_sales_at";
const SEEN_PAID = "nh_money_seen_paid_ids";

/**
 * The two moments that make commission feel real: "you earned since you were
 * last here" and "your withdrawal landed". Seen-state is per browser
 * (localStorage); a mentor on a new device sees each moment once more.
 * The sales figure is gross x this month's tier rate, labelled as such; the
 * exact balance is the Withdraw card's.
 */
export function MoneyMoments({
  sales,
  payouts,
  rate,
}: {
  sales: AffiliateSale[];
  payouts: AffiliatePayout[];
  rate: number;
}) {
  const [since] = useState(() => localStorage.getItem(SEEN_SALES));
  const [seenPaid, setSeenPaid] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(SEEN_PAID) ?? "[]");
    } catch {
      return [];
    }
  });
  const [salesOpen, setSalesOpen] = useState(true);

  // First visit sets the mark without a banner, so nobody gets "+40 sales".
  useEffect(() => {
    localStorage.setItem(SEEN_SALES, new Date().toISOString());
  }, []);

  const fresh = since
    ? sales.filter((s) => s.qualified && s.paidAt && s.paidAt > since)
    : [];
  const freshEarned = fresh.reduce((t, s) => t + s.gross * rate, 0);

  const landed = payouts.find((p) => p.status === "paid" && !seenPaid.includes(p.id));

  const dismissPaid = (id: string) => {
    const next = [...seenPaid, id];
    setSeenPaid(next);
    localStorage.setItem(SEEN_PAID, JSON.stringify(next));
  };

  if (!landed && (!salesOpen || fresh.length === 0)) return null;

  return (
    <div className="space-y-3">
      {landed && (
        <Card className="border-success/40 bg-success/10">
          <CardContent className="flex items-start gap-3 p-5">
            <PartyPopper className="mt-0.5 h-5 w-5 shrink-0 text-success" />
            <div className="flex-1">
              <p className="text-[15px] font-semibold">{rand(landed.amount)} is on its way to your bank</p>
              <p className="text-[12.5px] text-muted-foreground">
                Paid {landed.paidAt ? new Date(landed.paidAt).toLocaleDateString("en-ZA") : ""}
                {landed.reference ? ` · Ref ${landed.reference}` : ""}. Keep selling: every key adds to the next one.
              </p>
            </div>
            <button aria-label="Dismiss" onClick={() => dismissPaid(landed.id)} className="text-muted-foreground">
              <X className="h-4 w-4" />
            </button>
          </CardContent>
        </Card>
      )}
      {salesOpen && fresh.length > 0 && (
        <Card className="border-primary/40 bg-primary/5">
          <CardContent className="flex items-start gap-3 p-5">
            <TrendingUp className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div className="flex-1">
              <p className="text-[15px] font-semibold">
                +{rand(freshEarned)} from {fresh.length} new paid key{fresh.length === 1 ? "" : "s"}
              </p>
              <p className="text-[12.5px] text-muted-foreground">
                Since your last visit, at your {Math.round(rate * 100)}% rate this month.
              </p>
            </div>
            <button aria-label="Dismiss" onClick={() => setSalesOpen(false)} className="text-muted-foreground">
              <X className="h-4 w-4" />
            </button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
