import {
  Bot,
  KeyRound,
  LayoutDashboard,
  LifeBuoy,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";

export interface NavSection {
  label: string;
  url: string;
  icon: LucideIcon;
  /** Pages of this section, shown as tabs above the page. */
  tabs?: Array<{ label: string; url: string }>;
  /** Detail pages that belong here but have no tab. */
  also?: string[];
}

/**
 * The whole menu: the sidebar, the phone's bottom bar, the tabs and the page
 * title all read this. The first five sections are the bottom bar.
 */
export const NAV: NavSection[] = [
  { label: "Home", url: "/", icon: LayoutDashboard },
  {
    label: "Keys",
    url: "/generate",
    icon: KeyRound,
    tabs: [
      { label: "Create", url: "/generate" },
      { label: "All keys", url: "/dispatcher/licenses" },
      { label: "Reactivate", url: "/reactivate" },
      { label: "Stats", url: "/stats" },
    ],
    also: ["/license-details"],
  },
  {
    label: "Trade",
    url: "/dispatcher/quick-trade",
    icon: Zap,
    tabs: [
      { label: "Quick trade", url: "/dispatcher/quick-trade" },
      { label: "Normal trade", url: "/dispatcher/normal-trade" },
    ],
  },
  { label: "Robots", url: "/manage", icon: Bot, also: ["/dashboard/ea"] },
  {
    label: "Earnings",
    url: "/affiliate",
    icon: Wallet,
    tabs: [
      { label: "Commission", url: "/affiliate" },
      { label: "Website", url: "/builder" },
      { label: "Business", url: "/business" },
    ],
  },
  {
    label: "Help",
    url: "/tutorial",
    icon: LifeBuoy,
    tabs: [
      { label: "Hosting guide", url: "/tutorial" },
      { label: "Feedback", url: "/feedback" },
    ],
  },
];

/** The section a path belongs to; undefined for Profile and Settings. */
export function sectionOf(pathname: string): NavSection | undefined {
  if (pathname === "/") return NAV[0];
  return NAV.slice(1).find((s) =>
    [s.url, ...(s.tabs ?? []).map((t) => t.url), ...(s.also ?? [])].some((u) => pathname.startsWith(u)),
  );
}
