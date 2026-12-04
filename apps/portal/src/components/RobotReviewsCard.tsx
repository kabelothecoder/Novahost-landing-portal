import { useCallback, useEffect, useState } from "react";
import { Flag, MessageSquareReply, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { callAffiliate } from "@/lib/affiliate";

interface MentorReview {
  id: string;
  rating: number;
  text: string;
  name: string;
  status: "pending" | "approved";
  reply: string | null;
  reported: boolean;
  createdAt: string;
}

/**
 * Reviews of the mentor's own robot page. Subscribers write them, NovaHost
 * approves them; the mentor can reply in public or report one for a second
 * look. There is deliberately no delete.
 */
export function RobotReviewsCard() {
  const [rows, setRows] = useState<MentorReview[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await callAffiliate<{ reviews: MentorReview[] }>({ action: "reviews" });
      setRows(r.reviews ?? []);
      setErr(null);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load reviews.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const act = async (r: MentorReview, kind: "reply" | "report") => {
    const input =
      kind === "reply"
        ? window.prompt("Your public reply (shown under the review):", r.reply ?? "")
        : window.prompt("Why should NovaHost look at this review?");
    if (input === null || !input.trim()) return;
    setBusy(r.id);
    try {
      await callAffiliate(
        kind === "reply"
          ? { action: "review.reply", reviewId: r.id, reply: input.trim() }
          : { action: "review.report", reviewId: r.id, reason: input.trim() },
      );
      await load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Robot page reviews</CardTitle>
        <p className="text-[12.5px] text-muted-foreground">
          Written by your active subscribers. A review shows on your page once NovaHost approves it.
        </p>
      </CardHeader>
      <CardContent>
        {err && <p className="mb-3 text-[13px] text-destructive">{err}</p>}
        {rows === null ? (
          <Skeleton className="h-16 w-full" />
        ) : rows.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">
            No reviews yet. Ask your subscribers to leave one on your robot page; they verify with their licence key.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {rows.map((r) => (
              <li key={r.id} className="space-y-1.5 py-3">
                <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
                  <span className="flex" aria-label={`${r.rating} of 5 stars`}>
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        className={i < r.rating ? "h-3.5 w-3.5 fill-current text-amber-500" : "h-3.5 w-3.5 text-muted-foreground"}
                      />
                    ))}
                  </span>
                  <span className="font-medium">{r.name}</span>
                  <span className="text-muted-foreground">{new Date(r.createdAt).toLocaleDateString()}</span>
                  {r.status === "pending" && <Badge variant="secondary">Awaiting approval</Badge>}
                  {r.reported && <Badge variant="outline">Reported</Badge>}
                </div>
                <p className="whitespace-pre-wrap text-[13.5px]">{r.text}</p>
                {r.reply && <p className="border-l-2 pl-3 text-[13px] text-muted-foreground">You: {r.reply}</p>}
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => act(r, "reply")}>
                    <MessageSquareReply className="mr-1.5 h-3.5 w-3.5" />
                    {r.reply ? "Edit reply" : "Reply"}
                  </Button>
                  {!r.reported && (
                    <Button size="sm" variant="ghost" disabled={busy === r.id} onClick={() => act(r, "report")}>
                      <Flag className="mr-1.5 h-3.5 w-3.5" />
                      Report
                    </Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
