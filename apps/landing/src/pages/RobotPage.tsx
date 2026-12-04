import { ReportPage } from "@/components/ReportPage";
import { useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RobotReviews } from "@/components/RobotReviews";
import { IOS_APP_URL } from "@/lib/site";
import {
  getPayDetails,
  getRobotPage,
  safeAccent,
  symbolList,
  zar,
  type PayDetails,
  type RobotPageData,
  type Template,
} from "@/lib/robots";

/**
 * /r/<slug> — a mentor's robot page. One data model, six templates; the
 * template only changes type, colour treatment and section order.
 */

type Section = "about" | "results" | "students" | "community" | "pricing" | "brokers";

const LOOK: Record<Template, { hero: string; heading: string; order: Section[] }> = {
  minimal: { hero: "text-center", heading: "font-display font-semibold", order: ["about", "results", "pricing", "students", "brokers", "community"] },
  bold: { hero: "", heading: "font-display font-extrabold uppercase tracking-tight", order: ["pricing", "about", "results", "students", "brokers", "community"] },
  luxury: { hero: "text-center", heading: "font-serif font-medium", order: ["about", "results", "students", "pricing", "brokers", "community"] },
  data: { hero: "", heading: "font-mono font-semibold", order: ["results", "pricing", "about", "brokers", "students", "community"] },
  story: { hero: "", heading: "font-display font-semibold", order: ["about", "students", "results", "community", "pricing", "brokers"] },
  community: { hero: "text-center", heading: "font-display font-semibold", order: ["community", "students", "about", "results", "pricing", "brokers"] },
};

export default function RobotPage() {
  const { slug = "" } = useParams();
  const [page, setPage] = useState<RobotPageData | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "missing" | "error">("loading");

  useEffect(() => {
    setState("loading");
    // Dev-only: /r/demo?t=<template> renders sample data, no network.
    const demo = import.meta.env.DEV && slug === "demo";
    (demo
      ? import("@/lib/robotDemo").then((m) => m.demoPage(new URLSearchParams(location.search).get("t")))
      : getRobotPage(slug))
      .then((p) => {
        setPage(p);
        setState("ok");
        document.title = `${p.robot?.name ?? p.headline ?? "Robot"} by ${p.mentor} — NovaHost`;
      })
      .catch((e) => setState(e.message === "not-found" ? "missing" : "error"));
  }, [slug]);

  if (state !== "ok" || !page) {
    return (
      <Shell>
        <div className="mx-auto max-w-xl px-5 py-40 text-center">
          {state === "loading" && <div className="mx-auto h-8 w-48 animate-pulse rounded-full bg-card" />}
          {state === "missing" && (
            <>
              <h1 className="font-display text-3xl font-semibold">This robot page is not live</h1>
              <p className="mt-3 text-ink-2">It may still be in review or has been taken down.</p>
            </>
          )}
          {state === "error" && <p className="text-ink-2">We could not load this page. Please refresh.</p>}
          <Link to="/robots" className="mt-8 inline-block rounded-full border border-edge px-6 py-3 text-sm">
            Browse all robots
          </Link>
        </div>
      </Shell>
    );
  }

  const t = (page.template in LOOK ? page.template : "minimal") as Template;
  const look = LOOK[t];
  const accent = t === "luxury" && !page.accent ? "#D4AF37" : safeAccent(page.accent);
  const name = page.robot?.name ?? page.headline ?? "Robot";
  const symbols = symbolList(page.robot?.symbols);
  const prices = page.prices?.length
    ? page.prices
    : page.priceZar
      ? [{ label: "Robot", zar: page.priceZar }]
      : [];
  const fromPrice = prices.length ? Math.min(...prices.map((p) => p.zar)) : null;
  const H2 = ({ children }: { children: ReactNode }) => (
    <h2 className={`${look.heading} text-2xl sm:text-3xl`}>{children}</h2>
  );

  const sections: Record<Section, ReactNode> = {
    about: page.about ? (
      <section key="about">
        <H2>How {name} trades</H2>
        <p className={`mt-4 whitespace-pre-line text-ink-2 ${t === "story" ? "text-lg leading-8" : ""}`}>{page.about}</p>
        {symbols.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {symbols.map((s) => (
              <span key={s} className="rounded-full border border-edge px-3 py-1 font-mono text-xs text-ink-3">{s}</span>
            ))}
          </div>
        )}
      </section>
    ) : null,
    results: page.results.length ? (
      <section key="results">
        <div className="flex flex-wrap items-center gap-3">
          <H2>Results</H2>
          <span className="rounded-full border border-amber-500/40 px-3 py-1 text-xs text-amber-700">Mentor-reported</span>
        </div>
        <div className={`mt-6 grid gap-4 ${t === "data" ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {page.results.map((r, i) => (
            <figure key={i} className="overflow-hidden rounded-2xl border border-edge bg-card">
              <img src={r.url} alt={r.caption || `Result ${i + 1}`} loading="lazy" className="w-full" />
              {(r.caption || r.postedOn) && (
                <figcaption className="p-3 text-sm text-ink-2">
                  {r.caption} {r.postedOn && <span className="text-ink-4">· {r.postedOn}</span>}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
        <p className="mt-3 text-xs text-ink-4">
          Uploaded by {page.mentor}. NovaHost has not verified these results. Past results do not guarantee future returns.
        </p>
      </section>
    ) : null,
    students: page.testimonials.length ? (
      <section key="students">
        <H2>What students say</H2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {page.testimonials.map((q, i) => (
            <blockquote key={i} className="rounded-2xl border border-edge bg-card p-5">
              <p className="text-ink-2">“{q.quote}”</p>
              <footer className="mt-3 text-sm text-ink-3">
                {q.name} {q.handle && <span className="text-ink-4">{q.handle}</span>}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>
    ) : null,
    community: page.groupLinks.length ? (
      <section key="community">
        <H2>Join the community</H2>
        <div className="mt-6 flex flex-wrap gap-3">
          {page.groupLinks.map((g, i) => (
            <a key={i} href={g.url} target="_blank" rel="noopener noreferrer nofollow" className="rounded-full border border-edge px-5 py-2.5 text-sm hover:border-ink-4">
              {g.label || g.platform || "Group"}
            </a>
          ))}
        </div>
      </section>
    ) : null,
    brokers: page.brokerLinks.length ? (
      <section key="brokers">
        <H2>Recommended brokers</H2>
        <ul className="mt-5 space-y-3">
          {page.brokerLinks.map((b, i) => (
            <li key={i}>
              <a href={b.url} target="_blank" rel="noopener noreferrer nofollow sponsored" className="underline decoration-edge underline-offset-4 hover:decoration-ink-3">
                {b.label || b.url}
              </a>
              {b.note && <span className="ml-2 text-sm text-ink-4">{b.note}</span>}
            </li>
          ))}
        </ul>
      </section>
    ) : null,
    pricing: (
      <section key="pricing" className="rounded-3xl border p-6 sm:p-8" style={{ borderColor: `${accent}55`, background: `${accent}0D` }}>
        <H2>Get {name}</H2>
        {prices.length > 1 && (
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {prices.map((p, i) => (
              <div key={i} className="rounded-2xl border border-edge bg-card p-5">
                <p className="text-sm font-medium text-ink-2">{p.label}</p>
                <p className="mt-1 font-display text-3xl font-bold" style={{ color: accent }}>{zar(p.zar)}</p>
                {p.note && <p className="mt-2 text-sm text-ink-3">{p.note}</p>}
              </div>
            ))}
          </div>
        )}
        <ol className="mt-5 space-y-2 text-ink-2">
          <li>
            1. Buy the robot from {page.mentor}
            {prices.length === 1 ? ` for ${zar(prices[0].zar)}` : prices.length > 1 ? " (pick your version above)" : ""}.
          </li>
          <li>2. Install the NovaHost app and get your plan.</li>
          <li>3. Enter the licence key {page.mentor} sends you and connect your broker.</li>
        </ol>
        <BuyBox slug={page.slug} accent={accent} />
        <a href={IOS_APP_URL} className="mt-4 inline-block text-sm text-ink-3 underline underline-offset-4">
          Get the NovaHost app
        </a>
      </section>
    ),
  };

  return (
    <Shell luxury={t === "luxury"}>
      <header
        className={`px-5 pb-16 pt-32 ${look.hero}`}
        style={{
          background: page.robot?.avatar
            ? `linear-gradient(to bottom, #FFFFFFd9, #FFFFFF), url(${page.robot.avatar}) center/cover`
            : `radial-gradient(ellipse at top, ${accent}33, transparent 60%)`,
        }}
      >
        <div className="mx-auto max-w-4xl">
          <p className="font-mono text-xs uppercase tracking-[0.2em]" style={{ color: accent }}>
            {name} · by {page.mentor}
          </p>
          <h1 className={`${look.heading} mt-4 text-4xl sm:text-6xl`}>{page.headline ?? name}</h1>
          {page.tagline && <p className="mt-4 text-lg text-ink-2">{page.tagline}</p>}
          {t === "bold" && fromPrice != null && (
            <p className="mt-6 font-display text-5xl font-extrabold" style={{ color: accent }}>
              {prices.length > 1 && <span className="mr-2 text-2xl">from</span>}
              {zar(fromPrice)}
            </p>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-16 px-5 pb-24">
        {look.order.map((s) => sections[s])}

        <RobotReviews slug={page.slug} accent={accent} />

        <section className="border-t border-hairline pt-8 text-xs leading-6 text-ink-4">
          <p>
            Payment for this robot goes directly to {page.mentor}. NovaHost is not a party to this sale and cannot refund it.
            NovaHost provides the app that hosts the robot. Trading leveraged products carries a high risk of loss.
          </p>
          <ReportPage slug={page.slug} />
        </section>
      </main>
    </Shell>
  );
}

function Shell({ children, luxury }: { children: ReactNode; luxury?: boolean }) {
  return (
    <div className={`min-h-screen ${luxury ? "bg-[#FBFAF7]" : ""}`}>
      <Header />
      {children}
      <Footer />
    </div>
  );
}

/** Bank details stay hidden until the buyer taps Buy (fetched on demand, not in the page payload). */
function BuyBox({ slug, accent }: { slug: string; accent: string }) {
  const [pay, setPay] = useState<PayDetails | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (pay) {
    return (
      <div className="mt-6 rounded-2xl border border-edge bg-card p-5">
        <p className="text-sm text-ink-3">
          Pay {pay.mentor} directly
          {pay.method === "eft" ? " by EFT" : pay.method === "crypto" ? " in crypto (USDT)" : ""}:
        </p>
        {pay.method === "link" && pay.detail && /^https:\/\//i.test(pay.detail) ? (
          <a
            href={pay.detail}
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="mt-3 inline-block rounded-full px-6 py-2.5 font-semibold text-white"
            style={{ background: accent }}
          >
            Pay {pay.mentor}
          </a>
        ) : (
          <p className="mt-2 whitespace-pre-line font-mono text-sm">{pay.detail || "Contact the mentor for payment details."}</p>
        )}
        <p className="mt-3 text-xs text-ink-4">Payment goes directly to {pay.mentor}. NovaHost is not a party to this sale.</p>
      </div>
    );
  }
  return (
    <div className="mt-6">
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          setErr(null);
          getPayDetails(slug).then(setPay).catch((e) => setErr(e.message)).finally(() => setBusy(false));
        }}
        className="rounded-full px-7 py-3 font-semibold text-white disabled:opacity-60"
        style={{ background: accent }}
      >
        {busy ? "Loading…" : "Buy this robot"}
      </button>
      {err && <p className="mt-2 text-sm text-ink-3">{err}</p>}
    </div>
  );
}
