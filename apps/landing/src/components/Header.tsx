import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Wordmark } from "./Brand";
import { IOS_APP_URL } from "@/lib/site";

/** [number, label, href]. The number is kept for the footer's shape only. */
export const NAV = [
  ["01", "Robots", "/robots"],
  ["02", "How it works", "/#how-it-works"],
  ["03", "The app", "/#the-app"],
  ["04", "Pricing", "/#pricing"],
  ["05", "Guide", "/guide"],
  ["06", "FAQ", "/#faq"],
] as const;

/**
 * Sticky, translucent white bar, Apple-style. There is no Sign in here: nobody
 * signs in on this site. The portal and admin live on their own hostnames.
 */
export function Header() {
  const [open, setOpen] = useState(false);

  // A hash link with the sheet open leaves the menu covering the section.
  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("hashchange", close);
    return () => window.removeEventListener("hashchange", close);
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b border-hairline/70 bg-white/75 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-14 max-w-[1080px] items-center justify-between gap-4 px-5">
        <Wordmark size={24} />

        <nav className="hidden items-center gap-8 md:flex">
          {NAV.map(([, label, href]) => (
            <a key={href} href={href} className="text-[13px] text-ink-2 transition-colors hover:text-ink">
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={IOS_APP_URL}
            className="rounded-full bg-violet px-4 py-1.5 text-[13px] font-medium text-white transition-opacity hover:opacity-90"
          >
            Get the app
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink-2 hover:bg-surface md:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-hairline bg-white px-5 pb-4 md:hidden">
          {NAV.map(([, label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="block border-b border-hairline py-3.5 text-[17px] text-ink"
            >
              {label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
