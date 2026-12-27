import { NavLink, useLocation } from "react-router-dom";
import { NAV, sectionOf } from "@/lib/nav";
import { cn } from "@/lib/utils";

/** The pages of the current section. Scrolls sideways on a narrow phone. */
export function SectionTabs() {
  const tabs = sectionOf(useLocation().pathname)?.tabs;
  if (!tabs) return null;

  return (
    <nav aria-label="Section" className="mb-6 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {tabs.map((t) => (
        <NavLink
          key={t.url}
          to={t.url}
          className={({ isActive }) =>
            cn(
              "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors md:h-9",
              isActive
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )
          }
        >
          {t.label}
        </NavLink>
      ))}
    </nav>
  );
}

/** Phones only: the five everyday sections within thumb reach. */
export function BottomBar() {
  const current = sectionOf(useLocation().pathname);
  return (
    <nav
      aria-label="Main"
      className="glass fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 grid grid-cols-5 rounded-full p-1 md:hidden"
    >
      {NAV.slice(0, 5).map((s) => {
        const active = s === current;
        return (
          <NavLink
            key={s.url}
            to={s.url}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium",
              active ? "bg-primary/15 text-primary" : "text-muted-foreground",
            )}
          >
            <s.icon className="h-5 w-5" />
            {s.label}
          </NavLink>
        );
      })}
    </nav>
  );
}
