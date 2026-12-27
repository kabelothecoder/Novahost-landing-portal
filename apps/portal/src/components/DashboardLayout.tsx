import { Outlet } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { BottomBar, SectionTabs } from "@/components/SectionNav";
import { TopNavbar } from "@/components/TopNavbar";
import { useIsMobile } from "@/hooks/use-mobile";

/*
 * Sidebar, header and one scrolling column. The glow behind them is painted by
 * `body` (index.css), so nothing here may set an opaque background.
 */
export function DashboardLayout() {
  const isMobile = useIsMobile();

  return (
    <SidebarProvider defaultOpen={!isMobile}>
      <div className="flex min-h-screen w-full">
        <AppSidebar />

        <div className="relative flex h-dvh min-w-0 flex-1 flex-col overflow-y-auto">
          <TopNavbar />

          <main className="animate-enter flex-1 px-4 pb-28 pt-5 md:px-8 md:py-6">
            <SectionTabs />
            <Outlet />
          </main>
        </div>

        <BottomBar />
      </div>
    </SidebarProvider>
  );
}
