import { NavLink, useLocation } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";
import { NAV, sectionOf } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Sidebar, SidebarContent, useSidebar } from "@/components/ui/sidebar";

/*
 * Six sections instead of thirteen links; each section's pages are tabs at the
 * top of the page (see lib/nav.ts). Profile and Settings stay in the account
 * menu, where people look for them.
 */
export function AppSidebar() {
  const { state, setOpenMobile } = useSidebar();
  const current = sectionOf(useLocation().pathname);
  const isMobile = useIsMobile();
  const isCollapsed = state === "collapsed" && !isMobile;

  return (
    <Sidebar
      className="border-sidebar-border"
      collapsible={isMobile ? "offcanvas" : "icon"}
      variant={isMobile ? "floating" : "sidebar"}
    >
      <SidebarContent className="gap-0">
        {/* Brand — sized to match the header opposite it so the hairlines line up */}
        <div
          className={cn(
            "flex h-16 shrink-0 items-center gap-2.5 border-b border-sidebar-border",
            isCollapsed ? "justify-center px-2" : "px-4",
          )}
        >
          <img
            src="/novahost-mark.png"
            alt=""
            aria-hidden="true"
            className="h-8 w-8 shrink-0 rounded-md object-cover"
          />
          {!isCollapsed && (
            <span className="text-[15px] font-semibold text-sidebar-accent-foreground">NovaHost</span>
          )}
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto px-2 py-4">
          <ul className="space-y-1">
            {NAV.map((s) => {
              const active = s === current;
              return (
                <li key={s.url}>
                  <NavLink
                    to={s.url}
                    title={isCollapsed ? s.label : undefined}
                    aria-label={isCollapsed ? s.label : undefined}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpenMobile(false)}
                    className={cn(
                      "flex h-11 items-center gap-3 rounded-full text-sm transition-colors md:h-10",
                      isCollapsed ? "justify-center px-0" : "px-3.5",
                      active
                        ? "bg-primary/15 font-semibold text-primary"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )}
                  >
                    <s.icon className="h-[18px] w-[18px] shrink-0" />
                    {!isCollapsed && <span className="truncate">{s.label}</span>}
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </SidebarContent>
    </Sidebar>
  );
}
