import { PageHero, PageShell } from "@/components/PageShell";
import { Faq, Pricing, WhySection } from "@/components/sections";

export default function PricingPage() {
  return (
    <PageShell title="Pricing · NovaHost">
      <PageHero eyebrow="Pricing" title="Cheaper than a VPS. Simpler too." sub="Pay once for a block of days. Nothing renews by itself." />
      <Pricing />
      <WhySection />
      <Faq />
    </PageShell>
  );
}
