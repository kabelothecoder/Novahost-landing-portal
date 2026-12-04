import { useEffect } from "react";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Reveal } from "./Reveal";

/** Header + footer + document title, shared by every marketing page. */
export function PageShell({ title, children }: { title: string; children: React.ReactNode }) {
  useEffect(() => {
    document.title = title;
  }, [title]);
  return (
    <div className="min-h-screen overflow-x-hidden bg-ground text-ink">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  );
}

/** The big centred title block that opens an inner page. */
export function PageHero({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <section className="px-6 pb-6 pt-20 text-center sm:pt-24">
      <Reveal>
        <p className="text-[15px] font-semibold text-violet">{eyebrow}</p>
        <h1
          className="mx-auto mt-3 max-w-[18ch] font-display text-[clamp(2.5rem,6.5vw,4.75rem)] font-semibold leading-[1.04] tracking-[-0.035em]"
          style={{ textWrap: "balance" }}
        >
          {title}
        </h1>
        {sub && <p className="mx-auto mt-5 max-w-[50ch] text-[clamp(1.05rem,2vw,1.25rem)] leading-relaxed text-ink-3">{sub}</p>}
      </Reveal>
    </section>
  );
}
