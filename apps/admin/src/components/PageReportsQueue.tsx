import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { api, type PageReportRow } from "@/lib/api";
import { relative } from "@/lib/format";
import { useAsync } from "@/hooks/use-async";
import { useToast } from "@/hooks/use-toast";
import { Empty, LoadError, Panel, TableSkeleton } from "@/components/primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const REASON: Record<PageReportRow["reason"], string> = {
  fake_results: "Fake results",
  scam: "Scam / took money",
  impersonation: "Impersonation",
  offensive: "Offensive",
  other: "Other",
};

/**
 * "Report this page" from public robot pages. Recording a decision does not
 * unpublish anything: take a page down on the Websites tab, then mark the
 * report actioned.
 */
export default function PageReportsQueue() {
  const { toast } = useToast();
  const { data, error, loading, reload } = useAsync(() => api.reportsList(), []);
  const [busy, setBusy] = useState<string | null>(null);

  const decide = async (id: string, decision: "open" | "dismissed" | "actioned") => {
    setBusy(id);
    try {
      await api.reportDecide(id, decision);
      toast({ title: decision === "dismissed" ? "Report dismissed" : decision === "actioned" ? "Marked actioned" : "Reopened" });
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
  const rows = [...(data?.reports ?? [])].sort((a, b) => Number(b.status === "open") - Number(a.status === "open"));

  return (
    <Panel
      title="Reported robot pages"
      description="Anyone viewing a robot page can report it. To take a page down, use the Websites tab, then mark the report actioned."
    >
      {loading ? (
        <TableSkeleton rows={3} cols={4} />
      ) : rows.length === 0 ? (
        <Empty title="No reports" body="Reports appear here when someone taps Report this page on a robot page." />
      ) : (
        <ul className="divide-y divide-border">
          {rows.map((r) => (
            <li key={r.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
                  <Badge variant={r.status === "open" ? "destructive" : "outline"}>{r.status}</Badge>
                  <span className="font-medium">{REASON[r.reason]}</span>
                  <span className="text-muted-foreground">
                    on {r.page} ({r.mentorName}) · {relative(r.createdAt)}
                  </span>
                  {r.slug && (
                    <a
                      href={`https://novahost-ea.app/r/${r.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                    >
                      View page <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {r.pageStatus && r.pageStatus !== "live" && <Badge variant="secondary">page {r.pageStatus}</Badge>}
                </div>
                {r.detail && <p className="whitespace-pre-wrap text-[13.5px]">{r.detail}</p>}
                {r.contact && <p className="text-[12.5px] text-muted-foreground">Reporter contact: {r.contact}</p>}
              </div>
              <div className="flex shrink-0 gap-2">
                {r.status === "open" ? (
                  <>
                    <Button size="sm" disabled={busy === r.id} onClick={() => decide(r.id, "actioned")}>
                      Actioned
                    </Button>
                    <Button size="sm" variant="outline" disabled={busy === r.id} onClick={() => decide(r.id, "dismissed")}>
                      Dismiss
                    </Button>
                  </>
                ) : (
                  <Button size="sm" variant="ghost" disabled={busy === r.id} onClick={() => decide(r.id, "open")}>
                    Reopen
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
