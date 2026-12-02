import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BatteryCharging,
  Building2,
  Check,
  ChevronRight,
  Fingerprint,
  Gauge,
  Layers,
  MonitorOff,
  Plus,
  SlidersHorizontal,
  Target,
  Trophy,
  Users,
  WifiOff,
} from "lucide-react";
import { Heading, SectionLabel } from "@/components/Brand";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Reveal } from "@/components/Reveal";
import { APP_PRICE_ZAR, IOS_APP_URL, PAYPAL_DAYS, PAYPAL_PRICE_USD } from "@/lib/site";
import { listRobots, safeAccent, symbolList, type RobotCard, zar } from "@/lib/robots";

/**
 * The marketing home page, redesigned 2026-12-02: white, premium, minimal.
 * One accent (violet), huge type, generous space, real app screens. No fake
 * testimonials and no invented results: the robot grid shows only published
 * robot pages, and hides itself when there are none.
 */

const PRICE_LINE = `R${APP_PRICE_ZAR} / ${PAYPAL_DAYS} days`;
const USD_LINE = `about US$${PAYPAL_PRICE_USD.toFixed(2)}`;

const COMPARISON = [
  ["Somewhere to run it", "A PC left on, or a rented VPS", "Nothing. We run it for you"],
  ["Cost to keep running", "Electricity, or ~$15/month for a VPS", `${PRICE_LINE}, hosting included`],
  ["When your machine is off", "The robot stops", "The robot keeps trading"],
  ["Setting it up", "Install MetaTrader, attach the EA, tune it", "Enter a key, connect your broker"],
  ["Watching it", "Remote desktop into the VPS", "Open the app"],
] as const;

const STEPS = [
  ["Install the app", "Open app.novahost-ea.app in Safari and add it to your Home Screen. No App Store."],
  ["Pay and enter your key", `${PRICE_LINE} with PayPal, then type the licence key from your robot provider.`],
  ["Connect your broker", "Your own MT4 or MT5 login. Your money never leaves your broker."],
  ["Leave it running", "Trades run on our servers. Lock the phone, let the battery die. It keeps going."],
] as const;

const FEATURES = [
  [MonitorOff, "No PC. No VPS.", "NovaHost is the machine that stays switched on, so you don't own one or rent one."],
  [BatteryCharging, "Nothing runs on your phone", "Execution is server-side. The app is where you watch and configure."],
  [Gauge, "Sized to your balance", "Lots follow your real balance and the risk you set, on small and large accounts alike."],
  [SlidersHorizontal, "Your limits, not the bot's", "Risk per trade and max open positions. Trades that break your rules never reach your broker."],
  [Layers, "Only symbols you allow", "Pick the instruments the robot may touch. Everything else is refused."],
  [Building2, "Any MT4 or MT5 broker", "No approved list and nothing to migrate. Your broker, your account."],
  [Fingerprint, "One licence, one phone", "Your key binds to your handset, so it can't be passed around."],
  [WifiOff, "Survives a dead signal", "Lose connection and the app keeps working on its last good licence for days."],
] as const;

const POWER = [
  [Users, "Multiple broker accounts", "One licence, several MT4/MT5 accounts, each with its own lot size."],
  [Trophy, "Funded & challenge accounts", "Daily loss and max drawdown rules, Phase 1, Phase 2 or Funded."],
  [Target, "Daily target lock", "Stop for the day at your profit target or loss limit, or keep going. Your call."],
] as const;

const FAQ = [
  ["What is an Expert Advisor?", "A program that trades a MetaTrader account with a fixed strategy: entries, stops and targets, without you pressing anything. Traders call them EAs, robots or bots. They are software, not a guarantee of profit."],
  ["Do I need a computer?", "No. An EA normally only runs while MetaTrader is open on a PC, which is why people rent a VPS. NovaHost runs it for you; you need the app and your broker login."],
  ["Does it trade when my phone is off?", "Yes. Orders are placed from our servers against your broker account. The app is a window onto what's happening, not the thing making it happen."],
  ["Where does my licence key come from?", "From whoever supplied your robot. The key tells NovaHost which strategy to run. Get it before you pay."],
  ["Is my money safe?", "Your funds stay in your own broker account. NovaHost never holds, moves or withdraws them. A robot can still lose money: trade only what you can afford to lose."],
  ["Is this a subscription?", `No auto-billing. You pay ${PRICE_LINE} (${USD_LINE}) with PayPal and pay again only if you want more time.`],
  ["Which brokers work?", "Any broker that gives you MetaTrader 4 or 5 credentials."],
  ["I got a new phone. Now what?", "Moving your licence is a deliberate step in the app that keeps your key. It exists to stop key sharing, not to punish upgrades."],
] as const;

/** A real app screen in a clean iPhone frame. */
function Phone({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`relative mx-auto w-full max-w-[300px] ${className}`}>
      <div className="rounded-[3rem] bg-[#1D1D1F] p-[9px] shadow-[0_50px_100px_-30px_rgba(29,29,31,0.45)]">
        <img src={src} alt={alt} loading="lazy" className="w-full rounded-[2.5rem]" />
      </div>
    </div>
  );
}

function RobotGrid() {
  const [robots, setRobots] = useState<RobotCard[] | null>(null);
  useEffect(() => {
    listRobots().then(setRobots).catch(() => setRobots([]));
  }, []);
  if (!robots || robots.length === 0) return null;

  return (
    <section id="robots" className="scroll-mt-16 px-6 py-28">
      <div className="mx-auto max-w-[1080px]">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionLabel>Marketplace</SectionLabel>
            <Heading>Robots you can run today.</Heading>
          </div>
          <Link to="/robots" className="inline-flex items-center gap-1 text-[15px] text-violet hover:underline">
            See all robots <ChevronRight size={16} />
          </Link>
        </Reveal>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {robots.slice(0, 6).map((r) => (
            <Link
              key={r.slug}
              to={`/r/${r.slug}`}
              className="group rounded-3xl bg-surface p-6 transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="flex items-center gap-3">
                {r.robot?.avatar ? (
                  <img src={r.robot.avatar} alt="" className="h-12 w-12 rounded-2xl object-cover" />
                ) : (
                  <div className="h-12 w-12 rounded-2xl" style={{ background: safeAccent(r.accent) }} />
                )}
                <div className="min-w-0">
                  <p className="truncate text-[17px] font-semibold text-ink">{r.robot?.name ?? r.headline}</p>
                  <p className="truncate text-[13px] text-ink-3">by {r.mentor}</p>
                </div>
              </div>
              {r.tagline && <p className="mt-4 line-clamp-2 text-[14px] text-ink-2">{r.tagline}</p>}
              <div className="mt-5 flex items-center justify-between text-[13px]">
                <span className="text-ink-3">{symbolList(r.robot?.symbols).slice(0, 3).join(" · ") || "MT4 / MT5"}</span>
                {r.priceZar != null && <span className="font-semibold text-ink">{zar(r.priceZar)}</span>}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-ground text-ink">
      <Header />

      {/* ═══ HERO ═══════════════════════════════════════════════════════════ */}
      <section className="px-6 pb-8 pt-20 text-center sm:pt-28">
        <Reveal>
          <p className="text-[15px] font-semibold text-violet">EA hosting, on your phone</p>
          <h1
            className="mx-auto mt-4 max-w-[14ch] font-display text-[clamp(2.9rem,8vw,6rem)] font-semibold leading-[1.02] tracking-[-0.035em]"
            style={{ textWrap: "balance" }}
          >
            Your robot. Your phone. No VPS.
          </h1>
          <p className="mx-auto mt-6 max-w-[46ch] text-[clamp(1.05rem,2vw,1.3rem)] leading-relaxed text-ink-3">
            NovaHost runs your MT4/MT5 Expert Advisor on our servers, around the clock. You watch
            and control it from an app.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <a
              href={IOS_APP_URL}
              className="rounded-full bg-violet px-7 py-3.5 text-[16px] font-medium text-white transition-opacity hover:opacity-90"
            >
              Get the app
            </a>
            <Link to="/guide" className="inline-flex items-center gap-1 text-[16px] text-violet hover:underline">
              How to use it <ChevronRight size={17} />
            </Link>
          </div>
          <p className="mt-5 text-[13px] text-ink-5">
            {PRICE_LINE} ({USD_LINE}). No subscription.
          </p>
        </Reveal>

        <Reveal className="mt-16">
          <div className="relative mx-auto max-w-[760px]">
            <div
              aria-hidden="true"
              className="absolute inset-x-10 top-24 -z-0 h-[60%] rounded-full bg-violet/10 blur-[90px]"
            />
            <div className="relative flex items-end justify-center gap-6">
              <Phone src="/app/scanner.png" alt="NovaHost chart scanner" className="hidden max-w-[230px] translate-y-10 opacity-90 sm:block" />
              <Phone src="/app/home.png" alt="NovaHost app home screen" className="z-10" />
              <Phone src="/app/voice.png" alt="NovaHost voice assistant" className="hidden max-w-[230px] translate-y-10 opacity-90 sm:block" />
            </div>
          </div>
        </Reveal>
      </section>

      {/* ═══ TRUST STRIP ═══════════════════════════════════════════════════ */}
      <section className="border-y border-hairline px-6 py-8">
        <div className="mx-auto grid max-w-[1080px] grid-cols-1 gap-6 text-center sm:grid-cols-3">
          {[
            ["24/7", "Runs on our servers"],
            ["Any", "MT4 or MT5 broker"],
            ["0", "Funds held by NovaHost"],
          ].map(([big, small]) => (
            <div key={small}>
              <p className="font-display text-[34px] font-semibold tracking-tight">{big}</p>
              <p className="text-[14px] text-ink-3">{small}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ═══ WHY ═══════════════════════════════════════════════════════════ */}
      <section id="what-it-is" className="scroll-mt-16 px-6 py-28">
        <div className="mx-auto max-w-[1080px]">
          <Reveal className="max-w-[720px]">
            <SectionLabel>Why NovaHost</SectionLabel>
            <Heading>An Expert Advisor needs a computer that never sleeps. Now it doesn't.</Heading>
          </Reveal>
          <Reveal className="mt-14 overflow-hidden rounded-3xl border border-hairline">
            <div className="grid grid-cols-3 bg-surface px-6 py-4 text-[13px] font-semibold text-ink-3">
              <span />
              <span>The old way</span>
              <span className="text-violet">With NovaHost</span>
            </div>
            {COMPARISON.map(([row, old, nova]) => (
              <div key={row} className="grid grid-cols-3 gap-4 border-t border-hairline px-6 py-5 text-[15px]">
                <span className="font-medium text-ink">{row}</span>
                <span className="text-ink-3">{old}</span>
                <span className="text-ink">{nova}</span>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══════════════════════════════════════════════════ */}
      <section id="how-it-works" className="scroll-mt-16 bg-surface px-6 py-28">
        <div className="mx-auto max-w-[1080px]">
          <Reveal className="text-center">
            <SectionLabel>How it works</SectionLabel>
            <Heading>Four steps. About ten minutes.</Heading>
          </Reveal>
          <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([title, body], i) => (
              <Reveal key={title} className="rounded-3xl bg-white p-7">
                <p className="font-display text-[44px] font-semibold leading-none text-violet">{i + 1}</p>
                <p className="mt-6 text-[19px] font-semibold">{title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-3">{body}</p>
              </Reveal>
            ))}
          </div>
          <div className="mt-12 text-center">
            <Link to="/guide" className="inline-flex items-center gap-1 text-[16px] text-violet hover:underline">
              Read the full step-by-step guide <ChevronRight size={17} />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ THE APP ════════════════════════════════════════════════════════ */}
      <section id="the-app" className="scroll-mt-16 px-6 py-28">
        <div className="mx-auto grid max-w-[1080px] items-center gap-16 lg:grid-cols-2">
          <Reveal>
            <SectionLabel>The app</SectionLabel>
            <Heading>Everything in your pocket. Nothing running on it.</Heading>
            <p className="mt-6 max-w-[44ch] text-[17px] leading-relaxed text-ink-3">
              See every trade, balance and position live. Set your risk once. The robot does the
              rest from our servers.
            </p>
          </Reveal>
          <Reveal>
            <Phone src="/app/home.png" alt="Live robot dashboard" />
          </Reveal>
        </div>

        <div className="mx-auto mt-28 grid max-w-[1080px] gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(([Icon, title, body]) => (
            <Reveal key={title}>
              <Icon size={26} strokeWidth={1.6} className="text-violet" />
              <p className="mt-4 text-[17px] font-semibold">{title}</p>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-3">{body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ SCANNER + VOICE ════════════════════════════════════════════════ */}
      <section className="bg-surface px-6 py-28">
        <div className="mx-auto grid max-w-[1080px] gap-6 lg:grid-cols-2">
          {[
            ["/app/scanner.png", "AI chart scanner", "Screenshot any chart. Get an entry, a stop and a target, scored against your own risk rules."],
            ["/app/voice.png", "Talk to your robot", "Push to talk. It answers out loud. Trade ideas are always tap-to-confirm, never automatic."],
          ].map(([src, title, body]) => (
            <Reveal key={title} className="overflow-hidden rounded-[2rem] bg-white px-8 pt-10 text-center">
              <p className="text-[26px] font-semibold tracking-tight">{title}</p>
              <p className="mx-auto mt-3 max-w-[38ch] text-[15.5px] leading-relaxed text-ink-3">{body}</p>
              <Phone src={src} alt={title} className="mt-10 max-w-[240px] translate-y-6" />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ═══ POWER FEATURES ═════════════════════════════════════════════════ */}
      <section className="px-6 py-28">
        <div className="mx-auto max-w-[1080px]">
          <Reveal className="text-center">
            <SectionLabel>For serious traders</SectionLabel>
            <Heading>Built for funded accounts too.</Heading>
          </Reveal>
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {POWER.map(([Icon, title, body]) => (
              <Reveal key={title} className="rounded-3xl border border-hairline p-8">
                <Icon size={26} strokeWidth={1.6} className="text-violet" />
                <p className="mt-5 text-[19px] font-semibold">{title}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-3">{body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <RobotGrid />

      {/* ═══ PRICING ════════════════════════════════════════════════════════ */}
      <section id="pricing" className="scroll-mt-16 bg-surface px-6 py-28">
        <div className="mx-auto max-w-[1080px] text-center">
          <Reveal>
            <SectionLabel>Pricing</SectionLabel>
            <Heading>One price. Everything included.</Heading>
          </Reveal>
          <Reveal className="mx-auto mt-14 max-w-[440px] rounded-[2rem] bg-white p-10 text-left shadow-[0_30px_80px_-40px_rgba(29,29,31,0.25)]">
            <p className="text-[15px] font-semibold text-ink-3">NovaHost app access</p>
            <p className="mt-3 flex items-baseline gap-2">
              <span className="font-display text-[56px] font-semibold leading-none tracking-tight">R{APP_PRICE_ZAR}</span>
              <span className="text-[17px] text-ink-3">/ {PAYPAL_DAYS} days</span>
            </p>
            <p className="mt-2 text-[14px] text-ink-3">{USD_LINE} via PayPal · no auto-billing</p>
            <ul className="mt-8 space-y-3 text-[15px]">
              {[
                "Your robot hosted 24/7, no VPS",
                "Any MT4 or MT5 broker",
                "Risk, symbol and daily limits",
                "Multiple and funded accounts",
                "1 free chart scan every month",
              ].map((x) => (
                <li key={x} className="flex gap-3">
                  <Check size={18} className="mt-0.5 shrink-0 text-violet" />
                  {x}
                </li>
              ))}
            </ul>
            <a
              href={IOS_APP_URL}
              className="mt-9 flex items-center justify-center gap-2 rounded-full bg-violet py-3.5 text-[16px] font-medium text-white transition-opacity hover:opacity-90"
            >
              Get the app <ArrowRight size={17} />
            </a>
            <p className="mt-4 text-center text-[12.5px] text-ink-5">
              You pay inside the app, after installing it. Extra chart scans: R150 for 20.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ═══ FAQ ════════════════════════════════════════════════════════════ */}
      <section id="faq" className="scroll-mt-16 px-6 py-28">
        <div className="mx-auto max-w-[760px]">
          <Reveal className="text-center">
            <SectionLabel>Questions</SectionLabel>
            <Heading>Good to know.</Heading>
          </Reveal>
          <div className="mt-12 divide-y divide-hairline border-y border-hairline">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[17px] font-medium">
                  {q}
                  <Plus size={18} className="shrink-0 text-ink-3 transition-transform group-open:rotate-45" />
                </summary>
                <p className="mt-3 pr-8 text-[15.5px] leading-relaxed text-ink-3">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FINAL CTA ══════════════════════════════════════════════════════ */}
      <section id="download" className="px-6 pb-28 text-center">
        <Reveal className="mx-auto max-w-[760px] rounded-[2.5rem] bg-surface px-8 py-20">
          <Heading>Put your robot to work.</Heading>
          <p className="mx-auto mt-4 max-w-[40ch] text-[17px] text-ink-3">
            Install the app on your iPhone in under a minute.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href={IOS_APP_URL}
              className="rounded-full bg-violet px-7 py-3.5 text-[16px] font-medium text-white transition-opacity hover:opacity-90"
            >
              Get the app
            </a>
            <Link to="/guide" className="inline-flex items-center gap-1 text-[16px] text-violet hover:underline">
              Setup guide <ChevronRight size={17} />
            </Link>
          </div>
        </Reveal>
      </section>

      <Footer />
    </div>
  );
}
