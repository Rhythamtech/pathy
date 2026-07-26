import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  LogOut,
  Settings,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { AppSidebar } from "./AppSidebar";
import { ThemeToggle } from "../ThemeToggle";
import { SidebarProvider, SidebarInset } from "../ui/sidebar";
import { Sheet } from "../ui/sheet";
import { Avatar } from "../ui/avatar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "../ui/dropdown-menu";

export const AuthShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, signout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  const getBreadcrumbs = () => {
    const p = location.pathname;
    if (p === "/app" || p === "/app/generate") {
      return [{ label: "Aether", href: "/app/generate" }, { label: "Define Learning Goal" }];
    }
    if (p.startsWith("/app/run/")) {
      const runId = p.split("/")[3] || "active";
      return [
        { label: "Aether", href: "/app/generate" },
        { label: "Research Pipeline", href: "/app/generate" },
        { label: `Run #${runId.slice(-6)}` },
      ];
    }
    if (p.startsWith("/app/roadmap/")) {
      return [
        { label: "Aether", href: "/app/generate" },
        { label: "My Roadmaps", href: "/app/roadmaps" },
        { label: "Roadmap Detail" },
      ];
    }
    if (p.startsWith("/app/roadmaps")) {
      return [{ label: "Aether", href: "/app/generate" }, { label: "My Roadmaps" }];
    }
    if (p.startsWith("/app/settings")) {
      return [{ label: "Aether", href: "/app/generate" }, { label: "Settings" }];
    }
    return [{ label: "Aether", href: "/app/generate" }];
  };

  const breadcrumbs = getBreadcrumbs();

  const handleSignout = () => {
    signout();
    navigate("/signin");
  };

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans selection:bg-primary/30 selection:text-primary">
        <div className="hidden md:flex h-full">
          <AppSidebar />
        </div>

        <Sheet
          isOpen={mobileSheetOpen}
          onClose={() => setMobileSheetOpen(false)}
          title="AETHER PIPELINE"
        >
          <AppSidebar onNavigateMobile={() => setMobileSheetOpen(false)} />
        </Sheet>

        {/* SidebarInset: Clean Inset layout */}
        <SidebarInset>
          {/* Header Bar */}
          <header className="flex h-16 w-full items-center justify-between border-b border-border bg-card px-6 md:px-8 shrink-0 z-10">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileSheetOpen(true)}
                className="flex md:hidden h-9 w-9 items-center justify-center rounded-[10px] border border-border bg-background text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

              <nav className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <React.Fragment key={idx}>
                      {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-border" />}
                      {crumb.href && !isLast ? (
                        <Link
                          to={crumb.href}
                          className="hover:text-primary transition-colors"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span className={isLast ? "text-primary font-semibold" : ""}>
                          {crumb.label}
                        </span>
                      )}
                    </React.Fragment>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />
              <DropdownMenu>
                <DropdownMenuTrigger>
                  <div className="flex items-center gap-2.5 rounded-[12px] border border-border bg-background p-1.5 pr-3 hover:border-primary/40 transition-colors shadow-sm cursor-pointer">
                    <Avatar
                      src={user?.avatarUrl}
                      fallback={user?.name || "U"}
                      className="h-7 w-7"
                    />
                    <div className="hidden sm:flex flex-col text-left leading-tight font-mono">
                      <span className="text-xs font-semibold text-foreground truncate max-w-[120px]">
                        {user?.name || "User"}
                      </span>
                      <span className="text-[10px] text-muted-foreground truncate max-w-[120px]">
                        {user?.email}
                      </span>
                    </div>
                  </div>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="right" className="w-56">
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-xs font-semibold text-foreground font-sans">{user?.name}</p>
                    <p className="text-[10px] font-mono text-muted-foreground truncate">{user?.email}</p>
                  </div>

                  <DropdownMenuItem onClick={() => navigate("/app/settings")}>
                    <Settings className="mr-2 h-4 w-4 text-primary" />
                    <span>Settings</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={() => navigate("/app/roadmaps")}>
                    <Sparkles className="mr-2 h-4 w-4 text-primary" />
                    <span>My Roadmaps</span>
                  </DropdownMenuItem>

                  <DropdownMenuSeparator />

                  <DropdownMenuItem onClick={handleSignout} className="text-red-500 hover:text-red-600">
                    <LogOut className="mr-2 h-4 w-4 text-red-500" />
                    <span>Sign out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          {/* Main content scroll view */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-background">
            <div className="mx-auto w-full max-w-[1280px] space-y-6">{children}</div>
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};
