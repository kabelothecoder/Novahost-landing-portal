import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { Banknote, Inbox, LayoutDashboard, LogOut, Menu, Moon, Radio, Sun, Users, X } from "lucide-react";
import { useTheme } from "next-themes";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface NavSection {
  label: string;
  icon: LucideIcon;
  /** The first page is where the section opens; the rest are tabs beside it. */
  pages: Array<{ to: string; label: string }>;
}

/**
 * Five sections rather than seventeen links: how is it going, the money, what
 * is waiting for a decision, the people, and the machine. The sidebar, the
 * phone's bottom bar and the tabs all read this.
 */
const NAV: NavSection[] = [
  { label: "Overview", icon: LayoutDashboard, pages: [{ to: "/", label: "Overview" }] },
  {
    label: "Money",
    icon: Banknote,
    pages: [
      { to: "/revenue", label: "Revenue" },
      { to: "/payments", label: "Payments & refunds" },
      { to: "/costs", label: "Costs" },
      { to: "/affiliate", label: "Affiliates" },
    ],
  },
  {
    label: "Approve",
    icon: Inbox,
    pages: [
      { to: "/approvals", label: "Mentors" },
      { to: "/payment-claims", label: "Payment claims" },
      { to: "/key-requests", label: "Key requests" },
      { to: "/device-moves", label: "Device moves" },
      { to: "/agreements", label: "Agreements & payouts" },
      { to: "/websites", label: "Websites" },
    ],
  },
  {
    label: "People",
    icon: Users,
    pages: [
      { to: "/subscriptions", label: "Subscriptions" },
      { to: "/directory", label: "Directory" },
      { to: "/comp-access", label: "Comp access" },
      { to: "/broadcast", label: "Broadcast" },
      { to: "/get-mentors", label: "Get mentors" },
    ],
  },
  {
    label: "Platform",
    icon: Radio,
    pages: [
      { to: "/signals", label: "Signal pipeline" },
      { to: "/licences", label: "Licences & devices" },
      { to: "/password", label: "Admin password" },
    ],
  },
];

const sectionOf = (pathname: string) =>
  pathname === "/" ? NAV[0] : NAV.slice(1).find((s) => s.pages.some((p) => pathname.startsWith(p.to)));

/** Phones only: the five sections within thumb reach. */
function BottomBar() {
  const current = sectionOf(useLocation().pathname);
  return (
    <nav
      aria-label="Main"
      className="glass fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-30 grid grid-cols-5 rounded-full p-1 lg:hidden"
    >
      {NAV.map((s) => (
        <NavLink
          key={s.label}
          to={s.pages[0].to}
          aria-current={s === current ? "page" : undefined}
          className={cn(
            "flex h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium",
            s === current ? "bg-primary/15 text-primary" : "text-muted-foreground",
          )}
        >
          <s.icon className="h-5 w-5" />
          {s.label}
        </NavLink>
      ))}
    </nav>
  );
}

function SectionTabs() {
  const pages = sectionOf(useLocation().pathname)?.pages ?? [];
  if (pages.length < 2) return null;
  return (
    <nav aria-label="Section" className="mb-6 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {pages.map((p) => (
        <NavLink
          key={p.to}
          to={p.to}
          className={({ isActive }) =>
            cn(
              "inline-flex h-10 shrink-0 items-center rounded-full px-4 text-sm font-medium transition-colors lg:h-9",
              isActive
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-accent hover:text-foreground",
            )
          }
        >
          {p.label}
        </NavLink>
      ))}
    </nav>
  );
}

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
    </Button>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const current = sectionOf(useLocation().pathname);
  return (
    <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-4">
      <ul className="space-y-1">
        {NAV.map((s) => (
          <li key={s.label}>
            <NavLink
              to={s.pages[0].to}
              onClick={onNavigate}
              aria-current={s === current ? "page" : undefined}
              className={cn(
                "flex h-11 items-center gap-3 rounded-full px-3.5 text-sm transition-colors lg:h-10",
                s === current
                  ? "bg-primary/15 font-semibold text-primary"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-foreground",
              )}
            >
              <s.icon className="h-[18px] w-[18px] shrink-0" />
              {s.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * The frame every admin page renders inside. The glow behind it is painted by
 * `body` (index.css), so nothing here may set an opaque background.
 */
export function AdminShell() {
  const { user, signOut } = useAdminAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  const title = sectionOf(pathname)?.label ?? "Admin";

  return (
    <div className="flex min-h-screen">
      {/* ── Sidebar (desktop) ── */}
      <aside className="hidden w-[248px] shrink-0 flex-col sticky top-0 h-dvh border-r border-sidebar-border bg-sidebar/60 backdrop-blur-xl lg:flex">
        <div className="flex items-center gap-2.5 border-b border-sidebar-border px-5 py-4">
          <img
            src="/novahost-mark.png"
            alt=""
            width={26}
            height={26}
            className="rounded-[22%] object-cover"
          />
          <div className="leading-tight">
            <p className="text-[14px] font-semibold">NovaHost</p>
            <p className="text-[11px] text-muted-foreground">Admin</p>
          </div>
        </div>
        <SidebarBody />
        <div className="border-t border-sidebar-border p-3">
          <p className="truncate px-2 pb-2 text-[11.5px] text-muted-foreground" title={user?.email ?? ""}>
            {user?.email}
          </p>
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-[13px]"
            onClick={() => void signOut()}
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign out
          </Button>
        </div>
      </aside>

      {/* ── Sidebar (mobile sheet) ── */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex h-full w-[268px] flex-col border-r border-sidebar-border bg-sidebar">
            <div className="flex items-center justify-between border-b border-sidebar-border px-5 py-4">
              <span className="text-[14px] font-semibold">NovaHost Admin</span>
              <Button variant="ghost" size="icon" onClick={() => setMobileOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <SidebarBody onNavigate={() => setMobileOpen(false)} />
            <div className="border-t border-sidebar-border p-3">
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2"
                onClick={() => void signOut()}
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign out
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* ── Content ── */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/60 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>
            <h1 className="text-[15px] font-semibold">{title}</h1>
          </div>
          <ThemeToggle />
        </header>

        <main className="min-w-0 flex-1 p-4 pb-28 sm:p-6 sm:pb-28 lg:pb-6">
          <SectionTabs />
          <Outlet />
        </main>
      </div>

      <BottomBar />
    </div>
  );
}
