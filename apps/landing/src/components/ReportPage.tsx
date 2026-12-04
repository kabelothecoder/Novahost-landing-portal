import { useState } from "react";
import { reportPage, type ReportReason } from "@/lib/robots";

const REASONS: Array<[ReportReason, string]> = [
  ["fake_results", "Results look fake"],
  ["scam", "Took payment, no robot / scam"],
  ["impersonation", "Pretends to be someone else"],
  ["offensive", "Offensive content"],
  ["other", "Something else"],
];

/** "Report this page": a small inline form that lands in the admin queue. */
export function ReportPage({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<ReportReason>("fake_results");
  const [text, setText] = useState("");
  const [contact, setContact] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  if (state === "sent") return <p className="mt-2">Thanks. NovaHost will review this page.</p>;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-2 inline-block underline">
        Report this page
      </button>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("busy");
    setError(null);
    try {
      await reportPage({ slug, reason, text, contact });
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not send your report.");
      setState("idle");
    }
  };

  return (
    <form onSubmit={submit} className="mt-3 max-w-md space-y-2 text-sm text-ink-2">
      <select
        value={reason}
        onChange={(e) => setReason(e.target.value as ReportReason)}
        aria-label="Reason"
        className="w-full rounded-xl border border-edge bg-card px-3 py-2"
      >
        {REASONS.map(([v, l]) => (
          <option key={v} value={v}>{l}</option>
        ))}
      </select>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={1000}
        rows={3}
        placeholder="What's wrong? (optional unless you chose Something else)"
        aria-label="Details"
        className="w-full rounded-xl border border-edge bg-card px-3 py-2"
      />
      <input
        value={contact}
        onChange={(e) => setContact(e.target.value)}
        maxLength={120}
        placeholder="Email or phone, if you want a reply (optional)"
        aria-label="Contact"
        className="w-full rounded-xl border border-edge bg-card px-3 py-2"
      />
      {error && <p className="text-red-600">{error}</p>}
      <button type="submit" disabled={state === "busy"} className="rounded-full bg-ink px-5 py-2 text-white disabled:opacity-60">
        {state === "busy" ? "Sending…" : "Send report"}
      </button>
    </form>
  );
}
