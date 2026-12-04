import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/Reveal";
import { FinalCta, Hero, HowItWorks, RobotGrid, TheApp, TrustStrip } from "@/components/sections";

/** Where each inner page leads, shown as a tile row under the app section. */
const EXPLORE = [
  ["/features", "Features", "Everything the app does, and why there's no VPS."],
  ["/pricing", "Pricing", "One price, everything included. No subscription."],
  ["/guide", "Setup guide", "Install to first trade, with pictures."],
  ["/mentors", "For mentors", "Host your robot and sell it from your own page."],
] as const;

/** Home: the short version. Detail lives on the inner pages. */
export default function Home() {
  return (
    <PageShell title="NovaHost · Your robot. Your phone. No VPS.">
      <Hero />
      <TrustStrip />
      <HowItWorks />
      <TheApp />
      <RobotGrid />

      <section className="px-6 pb-28">
        <div className="mx-auto grid max-w-[1080px] gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EXPLORE.map(([to, title, body], i) => (
            <Reveal key={to} index={i}>
              <Link
                to={to}
                className="group flex h-full flex-col rounded-3xl bg-surface p-7 transition-transform duration-300 hover:-translate-y-1"
              >
                <p className="text-[19px] font-semibold">{title}</p>
                <p className="mt-2 flex-1 text-[14.5px] leading-relaxed text-ink-3">{body}</p>
                <ArrowRight size={18} className="mt-6 text-violet transition-transform group-hover:translate-x-1" />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <FinalCta />
    </PageShell>
  );
}
