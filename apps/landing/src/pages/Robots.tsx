import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { listRobots, safeAccent, symbolList, zar, type RobotCard } from "@/lib/robots";

type Sort = "newest" | "price-low" | "price-high";

/** /robots — marketplace grid of admin-approved mentor robot pages. */
export default function Robots() {
  const [robots, setRobots] = useState<RobotCard[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("newest");

  useEffect(() => {
    document.title = "Robots — NovaHost";
    listRobots().then(setRobots).catch((e) => setError(e.message));
  }, []);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = (robots ?? []).filter((r) =>
      !needle
        ? true
        : [r.robot?.name, r.mentor, r.headline, ...symbolList(r.robot?.symbols)]
            .join(" ")
            .toLowerCase()
            .includes(needle),
    );
    if (sort === "price-low") list.sort((a, b) => (a.priceZar ?? 1e12) - (b.priceZar ?? 1e12));
    if (sort === "price-high") list.sort((a, b) => (b.priceZar ?? -1) - (a.priceZar ?? -1));
    return list;
  }, [robots, q, sort]);

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-6xl px-5 pb-24 pt-28">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan">Marketplace</p>
        <h1 className="mt-3 font-display text-4xl font-semibold sm:text-5xl">Find a robot</h1>
        <p className="mt-3 max-w-2xl text-ink-2">
          Robots you can run on NovaHost. You buy the robot from its provider directly, then run it from
          your phone with the NovaHost app. Results are reported by the provider.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search robot, provider or symbol (e.g. XAUUSD)"
            aria-label="Search robots"
            className="w-full rounded-full border border-edge bg-card px-5 py-3 text-sm outline-none placeholder:text-ink-4 focus:border-cyan"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            aria-label="Sort robots"
            className="rounded-full border border-edge bg-card px-5 py-3 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </div>

        {error && <p className="mt-10 text-ink-2">{error}</p>}
        {!robots && !error && (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-3xl bg-card" />
            ))}
          </div>
        )}
        {robots && shown.length === 0 && (
          <p className="mt-10 text-ink-2">
            {robots.length === 0 ? "The first robots are being approved. Check back soon." : "No robots match that search."}
          </p>
        )}

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((r) => {
            const accent = safeAccent(r.accent);
            const symbols = symbolList(r.robot?.symbols).slice(0, 4);
            return (
              <Link
                key={r.slug}
                to={`/r/${r.slug}`}
                className="group overflow-hidden rounded-3xl border border-edge bg-card transition hover:-translate-y-1 hover:border-ink-5"
              >
                <div
                  className="relative h-40 bg-cover bg-center"
                  style={{
                    backgroundImage: r.robot?.avatar
                      ? `linear-gradient(to top, #0C0E14, transparent 60%), url(${r.robot.avatar})`
                      : `radial-gradient(circle at 30% 20%, ${accent}55, transparent 70%)`,
                  }}
                />
                <div className="p-5">
                  <p className="text-xs text-ink-3">by {r.mentor}</p>
                  <h2 className="mt-1 font-display text-xl font-semibold">{r.robot?.name ?? r.headline}</h2>
                  {r.tagline && <p className="mt-2 line-clamp-2 text-sm text-ink-2">{r.tagline}</p>}
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {symbols.map((s) => (
                      <span key={s} className="rounded-full border border-edge px-2.5 py-0.5 font-mono text-[11px] text-ink-3">
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    <span className="font-display text-lg" style={{ color: accent }}>
                      {zar(r.priceZar) ?? "Ask provider"}
                    </span>
                    <span className="text-sm text-ink-3 group-hover:text-ink">View robot →</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
