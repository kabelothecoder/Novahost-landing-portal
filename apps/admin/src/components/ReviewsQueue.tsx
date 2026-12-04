import { useState } from "react";
import { Flag, Star } from "lucide-react";
import { api, type ReviewRow } from "@/lib/api";
import { relative } from "@/lib/format";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/hooks/use-toast";
import { Empty, LoadError, Panel, TableSkeleton } from "@/components/primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

/**
 * Robot-page reviews. Nothing a subscriber writes is public until it is
 * approved here. Reported reviews (flagged by the page's mentor) sort first
 * with the mentor's reason, so they get a second look.
 */
export default function ReviewsQueue() {
  const { toast } = useToast();
  const { data, error, loading, reload } = useAsync(() => api.reviewsList(), []);
  const [busy, setBusy] = useState<string | null>(null);

  const decide = async (id: string, decision: "approved" | "hidden" | "pending") => {
    setBusy(id);
    try {
      await api.reviewDecide(id, decision);
      toast({ title: decision === "approved" ? "Review published" : decision === "hidden" ? "Review hidden" : "Moved back to pending" });
      reload();
    } catch (err) {
      toast({
        title: "Could not update",
        description: err instanceof Error ? err.message : String(err),
        variant: "destructive",
      });
    } finally {
      setBusy(null);
    }
  };

  if (error) return <LoadError error={error} onRetry={reload} />;
  const rank = (r: ReviewRow) => (r.reported ? 0 : r.status === "pending" ? 1 : 2);
  const rows = [...(data?.reviews ?? [])].sort((a, b) => rank(a) - rank(b));

  return (
    <Panel
      title="Robot page reviews"
      description="Only active subscribers of a robot can review it. Approve to publish on the robot's page."
    >
      {loading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : rows.length === 0 ? (
        <Empty title="No reviews yet" body="Reviews appear here when a subscriber submits one on a robot page." />
      ) : (
        <ul className="divide-y divide-border">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
                  <span className="flex items-center gap-0.5" aria-label={`${r.rating} of 5 stars`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        className={i < r.rating ? "h-3.5 w-3.5 fill-current text-amber-500" : "h-3.5 w-3.5 text-muted-foreground"}
                      />
                    ))}
                  </span>
                  <span className="font-medium">{r.name}</span>
                  <span className="text-muted-foreground">
                    on {r.page} ({r.mentorName}) · {relative(r.createdAt)}
                  </span>
                  <Badge variant={r.status === "approved" ? "default" : r.status === "hidden" ? "outline" : "secondary"}>
                    {r.status}
                  </Badge>
                  {r.reported && (
                    <Badge variant="destructive" className="gap-1">
                      <Flag className="h-3 w-3" /> Reported
                    </Badge>
                  )}
                </div>
                <p className="whitespace-pre-wrap text-[13.5px]">{r.text}</p>
                {r.reported && r.reportReason && (
                  <p className="text-[12.5px] text-destructive">Mentor's reason: {r.reportReason}</p>
                )}
                {r.reply && <p className="text-[12.5px] text-muted-foreground">Mentor reply: {r.reply}</p>}
              </div>
              <div className="flex shrink-0 gap-2">
                {r.status !== "approved" && (
                  <Button size="sm" disabled={busy === r.id} onClick={() => decide(r.id, "approved")}>
                    Approve
                  </Button>
                )}
                {r.status !== "hidden" && (
                  <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => decide(r.id, "hidden")}>
                    Hide
                  </Button>
                )}
                {r.reported && r.status === "approved" && (
                  <Button size="sm" variant="ghost" disabled={busy === r.id} onClick={() => decide(r.id, "approved")}>
                    Keep, clear report
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
