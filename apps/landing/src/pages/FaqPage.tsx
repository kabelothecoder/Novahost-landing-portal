import { PageHero, PageShell } from "@/components/PageShell";
import { Faq, FinalCta } from "@/components/sections";

export default function FaqPage() {
  return (
    <PageShell title="Questions · NovaHost">
      <PageHero eyebrow="FAQ" title="Questions, answered." />
      <Faq />
      <FinalCta />
    </PageShell>
  );
}
