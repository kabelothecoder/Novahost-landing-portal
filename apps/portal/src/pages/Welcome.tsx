import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { COMPANY } from "@/components/LegalLayout";
import { Briefcase, Globe, KeyRound, Mail, Percent, Server, ShieldCheck, Wallet } from "lucide-react";

// Mirrors affiliate_settings.commission_tiers. shortcut: hardcoded copy, update if the admin retunes tiers.
const TIERS = [
  ["Bronze", "0+", "15%"],
  ["Silver", "10+", "20%"],
  ["Gold", "25+", "25%"],
  ["Diamond", "50+", "30%"],
] as const;

const STEPS = [
  "Apply, get approved and sign the agreement.",
  "Upload your robot and issue your first licence keys.",
  "Build your robot page and send it for approval.",
  "Share your page. Every student who pays for the app earns you commission.",
];

const MAIN_SITE = "https://novahost-ea.app";

const FEATURES = [
  {
    icon: Server,
    title: "Host your Expert Advisor",
    body: "Upload your trading robot once. NovaHost runs it server-side, so your students don't need a VPS or a PC left switched on.",
  },
  {
    icon: KeyRound,
    title: "Issue and manage licence keys",
    body: "Generate a key for each student, see which keys are active, and reactivate or revoke them from one place.",
  },
  {
    icon: ShieldCheck,
    title: "Approved mentors only",
    body: "Every mentor account is reviewed by hand before it can sign in. Students never use this portal. They use the NovaHost app.",
  },
  {
    icon: Percent,
    title: "Earn commission",
    body: "You earn tiered commission on every paid NovaHost app subscription from your students. The more paid keys in a month, the higher your rate on all of that month's sales. Your rate is set in the agreement you sign.",
  },
  {
    icon: Wallet,
    title: "Weekly payouts",
    body: "Commission builds up in your portal balance. Once it reaches R500 you can withdraw it, and withdrawals are paid by EFT to your bank account once a week.",
  },
  {
    icon: Globe,
    title: "Your own robot page",
    body: "novahost-ea.app/r/your-name. Six styles, your results, student wins, group links and reviews, listed in the robot marketplace once approved. Buyers pay you directly for the robot; NovaHost takes nothing on robot sales.",
  },
  {
    icon: Mail,
    title: "Monday scorecard",
    body: "Every week: your paid keys, what you earned, how close the next tier is, and one thing to do next.",
  },
  {
    icon: Briefcase,
    title: "Business Suite",
    body: "Track ad spend, cost per customer (CAC) and return on ad spend (ROAS), plan your posts on a content calendar, and run community challenges for your students.",
  },
];

/**
 * What a signed-out visitor sees at "/".
 *
 * The root used to bounce straight to /login, so the first thing anyone (or
 * any crawler) saw on this domain was a bare password form. Safe Browsing
 * flagged the domain as "Deceptive pages" twice on that shape. This page says
 * who runs the portal, what it is for, and links back to the main site, with
 * sign-in one click further in.
 */
export default function Welcome() {
  const legal = [
    { to: "/terms", label: "Terms" },
    { to: "/privacy", label: "Privacy" },
    { to: "/refunds", label: "Refunds" },
    { to: "/contact", label: "Contact" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2.5">
          {/* Decorative: the name sits right beside it. */}
          <img
            src="/novahost-mark.png"
            alt=""
            className="h-9 w-9 rounded-lg object-cover select-none"
            draggable={false}
          />
          <span className="font-semibold">{COMPANY.name} Mentor Portal</span>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/login">Sign in</Link>
        </Button>
      </header>

      <main className="mx-auto max-w-5xl px-4">
        <section className="py-14 text-center sm:py-20">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Your robot, on every student's phone
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            {COMPANY.name} hosts trading mentors' Expert Advisors and lets their students
            follow them from the NovaHost app. This portal is where approved mentors manage
            their robots, their students' licence keys, their robot page and their commission.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild>
              <Link to="/login">Mentor sign in</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/register">Apply to become a mentor</Link>
            </Button>
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            Looking for the NovaHost app?{" "}
            <a href={MAIN_SITE} className="text-primary hover:underline">
              Visit novahost-ea.app
            </a>
          </p>
        </section>

        <section className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <Card key={title} className="p-5">
              <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              <h2 className="mt-3 font-medium">{title}</h2>
              <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
            </Card>
          ))}
        </section>

        <section className="pb-16">
          <h2 className="text-center text-2xl font-semibold tracking-tight">Sell more, earn a bigger share</h2>
          <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-muted-foreground">
            Your tier is set by paid keys this month, and its rate applies to every sale that month.
          </p>
          <Card className="mx-auto mt-6 max-w-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Tier</th>
                  <th className="px-4 py-2.5 font-medium">Paid keys this month</th>
                  <th className="px-4 py-2.5 text-right font-medium">Commission</th>
                </tr>
              </thead>
              <tbody>
                {TIERS.map(([name, keys, rate]) => (
                  <tr key={name} className="border-t">
                    <td className="px-4 py-3 font-medium">{name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{keys}</td>
                    <td className="px-4 py-3 text-right font-semibold">{rate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </section>

        <section className="mx-auto max-w-xl pb-16">
          <h2 className="text-center text-2xl font-semibold tracking-tight">Four steps to your first sale</h2>
          <ol className="mt-6 space-y-3">
            {STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-4 rounded-lg border p-4 text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </section>

        <section className="mb-16 rounded-lg border border-border bg-muted/30 p-5 text-sm">
          <h2 className="font-medium">Applying? Use your real links.</h2>
          <p className="mt-1.5 text-muted-foreground">
            We approve every mentor by hand. Real, active Instagram, TikTok and group links get
            approved faster, and we ask how many clients you have. We need to know who is running
            robots on NovaHost and using the portal's features.
          </p>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        <nav className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <a href={MAIN_SITE} className="hover:underline">
            novahost-ea.app
          </a>
          {legal.map(({ to, label }) => (
            <span key={to} className="flex items-center gap-x-3">
              <span aria-hidden="true">&middot;</span>
              <Link to={to} className="hover:underline">
                {label}
              </Link>
            </span>
          ))}
        </nav>
        <p className="mt-2">
          &copy; {new Date().getFullYear()} {COMPANY.name} &middot; {COMPANY.address}
        </p>
      </footer>
    </div>
  );
}
