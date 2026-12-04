import { PageHero, PageShell } from "@/components/PageShell";
import { FinalCta, PowerFeatures, ScannerVoice, TheApp, WhySection } from "@/components/sections";

export default function Features() {
  return (
    <PageShell title="Features · NovaHost">
      <PageHero
        eyebrow="Features"
        title="Everything your robot needs. Nothing on your phone."
        sub="NovaHost is the always-on computer your Expert Advisor never had, with an app to watch and control it."
      />
      <WhySection />
      <TheApp />
      <ScannerVoice />
      <PowerFeatures />
      <FinalCta />
    </PageShell>
  );
}
