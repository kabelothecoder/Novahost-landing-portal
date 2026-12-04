import { useEffect, useState, type FormEvent } from "react";
import { getReviews, submitReview, type RobotReview } from "@/lib/robots";

/**
 * Reviews on a robot page. Only an active app subscriber of THIS robot can
 * write one (they prove it with their licence key, checked server-side), and
 * nothing shows until NovaHost approves it. With no approved reviews the list
 * is simply absent: no empty stars, no "be the first" pressure.
 */
export function RobotReviews({ slug, accent }: { slug: string; accent: string }) {
  const [data, setData] = useState<{ average: number | null; count: number; reviews: RobotReview[] } | null>(null);
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [key, setKey] = useState("");
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    getReviews(slug).then(setData).catch(() => setData(null));
  }, [slug]);

  const send = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    setMsg(null);
    try {
      await submitReview({ slug, licenseKey: key.trim(), rating, text: text.trim(), name: name.trim() });
      setMsg({ ok: true, text: "Thanks. Your review will appear once it has been checked." });
      setKey("");
      setText("");
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : "Something went wrong." });
    } finally {
      setSending(false);
    }
  };

  const stars = (n: number) => "★★★★★".slice(0, n) + "☆☆☆☆☆".slice(0, 5 - n);

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold">Subscriber reviews</h2>
        {data?.average != null && (
          <p className="text-sm text-ink-3">
            <span style={{ color: accent }}>{stars(Math.round(data.average))}</span> {data.average} from {data.count}{" "}
            {data.count === 1 ? "review" : "reviews"}
          </p>
        )}
      </div>

      {!!data?.reviews.length && (
        <ul className="mt-6 space-y-4">
          {data.reviews.map((r, i) => (
            <li key={i} className="rounded-2xl border border-hairline p-5">
              <p className="text-sm">
                <span style={{ color: accent }} aria-label={`${r.rating} of 5 stars`}>{stars(r.rating)}</span>
                <span className="ml-2 font-medium">{r.name}</span>
                <span className="ml-2 text-ink-4">{new Date(r.createdAt).toLocaleDateString()}</span>
              </p>
              <p className="mt-2 whitespace-pre-wrap text-ink-2">{r.text}</p>
              {r.reply && (
                <p className="mt-3 border-l-2 pl-3 text-sm text-ink-3" style={{ borderColor: accent }}>
                  <span className="font-medium">Mentor reply:</span> {r.reply}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-6 rounded-full border border-hairline px-5 py-2.5 text-sm font-medium hover:bg-surface"
        >
          Subscribed to this robot? Write a review
        </button>
      ) : (
        <form onSubmit={send} className="mt-6 space-y-4 rounded-2xl border border-hairline p-5">
          <fieldset>
            <legend className="text-sm font-medium">Your rating</legend>
            <div className="mt-1 flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-label={`${n} star${n > 1 ? "s" : ""}`}
                  aria-pressed={rating === n}
                  onClick={() => setRating(n)}
                  className="text-2xl leading-none"
                  style={{ color: n <= rating ? accent : "#C7C7CC" }}
                >
                  ★
                </button>
              ))}
            </div>
          </fieldset>
          <label className="block text-sm">
            <span className="font-medium">Licence key</span>
            <input
              required
              value={key}
              onChange={(e) => setKey(e.target.value)}
              autoComplete="off"
              className="mt-1 w-full rounded-xl border border-hairline px-3 py-2 font-mono uppercase"
            />
            <span className="mt-1 block text-xs text-ink-4">Used only to confirm you are an active subscriber. It is never shown.</span>
          </label>
          <label className="block text-sm">
            <span className="font-medium">Display name</span>
            <input
              required
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-hairline px-3 py-2"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Your review</span>
            <textarea
              required
              minLength={10}
              maxLength={1000}
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="mt-1 w-full rounded-xl border border-hairline px-3 py-2"
            />
          </label>
          {msg && <p className={`text-sm ${msg.ok ? "text-green-700" : "text-red-600"}`} role="status">{msg.text}</p>}
          <button
            type="submit"
            disabled={sending}
            className="rounded-full px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60"
            style={{ background: accent }}
          >
            {sending ? "Sending…" : "Send review"}
          </button>
        </form>
      )}
    </section>
  );
}
