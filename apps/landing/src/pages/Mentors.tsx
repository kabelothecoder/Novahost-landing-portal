import { Link } from "react-router-dom";
import { Check, ChevronRight, Globe, KeyRound, LineChart, Wallet } from "lucide-react";
import { Heading, SectionLabel } from "@/components/Brand";
import { PageHero, PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/Reveal";
import { SUPPORT_EMAIL } from "@/lib/site";

const PERKS = [
  [Globe, "Your own robot page", "novahost-ea.app/r/your-name. Pick one of six styles, add your results, students and links. Listed in the marketplace once approved."],
  [Wallet, "Sell direct, keep 100%", "Buyers pay you directly for your robot. NovaHost takes nothing on robot sales."],
  [LineChart, "15% on app subscriptions", "Earn commission on the NovaHost app plans your buyers pay for. Withdraw from R500, paid by EFT weekly."],
  [KeyRound, "Licence keys, handled", "Issue keys from the mentor portal. Each key binds to one phone, so it can't be shared."],
] as const;

const STEPS = [
  "Apply for a mentor account and sign the agreement.",
  "Upload your robot and issue your first licence keys.",
  "Build your robot page in the portal and send it for approval.",
  "Share your page. Buyers pay you, then run your robot on NovaHost.",
];

export default function Mentors() {
  return (
    <PageShell title="For mentors · NovaHost">
      <PageHero
        eyebrow="For mentors"
        title="Your robot, on every student's phone."
        sub="Host your Expert Advisor on NovaHost. Your students skip the VPS, and you get a page, a marketplace listing and commission."
      />

      <section className="px-6 py-20">
        <div className="mx-auto grid max-w-[1080px] gap-5 sm:grid-cols-2">
          {PERKS.map(([Icon, title, body], i) => (
            <Reveal key={title} index={i} className="rounded-3xl bg-surface p-8">
              <Icon size={26} strokeWidth={1.6} className="text-violet" />
              <p className="mt-5 text-[20px] font-semibold">{title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-3">{body}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="px-6 pb-28">
        <div className="mx-auto max-w-[760px]">
          <Reveal className="text-center">
            <SectionLabel>How to start</SectionLabel>
            <Heading>Four steps to your first sale.</Heading>
          </Reveal>
          <ol className="mt-12 space-y-4">
            {STEPS.map((s, i) => (
              <Reveal key={s} index={i}>
                <li className="flex items-center gap-5 rounded-2xl border border-hairline p-5 text-[16px]">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet text-[14px] font-semibold text-white">
                    {i + 1}
                  </span>
                  {s}
                </li>
              </Reveal>
            ))}
          </ol>
          <Reveal className="mt-12 rounded-[2rem] bg-surface p-10 text-center">
            <p className="text-[24px] font-semibold tracking-tight">Ready to host your robot?</p>
            <ul className="mx-auto mt-5 inline-flex flex-col gap-2 text-left text-[15px] text-ink-2">
              {["No setup fee", "You set your robot's price", "Results labelled mentor-reported, with your name on them"].map((x) => (
                <li key={x} className="flex gap-2">
                  <Check size={18} className="mt-0.5 text-violet" /> {x}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent("Hosting: I want to list my robot")}`}
                className="rounded-full bg-violet px-7 py-3.5 text-[16px] font-medium text-white hover:opacity-90"
              >
                Apply to host
              </a>
              <Link to="/robots" className="inline-flex items-center gap-1 text-[16px] text-violet hover:underline">
                See the marketplace <ChevronRight size={17} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </PageShell>
  );
}
