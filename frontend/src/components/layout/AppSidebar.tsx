import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  PlusCircle,
  FolderGit2,
  Settings as SettingsIcon,
  ChevronLeft,
  ChevronRight,
  Terminal,
  Key,
  Activity,
  LogOut,
  HelpCircle,
} from "lucide-react";
import { cn } from "../../lib/utils";
import { Badge } from "../ui/badge";
import { Avatar } from "../ui/avatar";
import { useAuth } from "../../context/AuthContext";
import { ThemeToggle } from "../ThemeToggle";
import { checkBackendHealth } from "../../lib/api";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  useSidebar,
} from "../ui/sidebar";

interface AppSidebarProps {
  onNavigateMobile?: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({ onNavigateMobile }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, signout } = useAuth();
  const { state, toggleSidebar } = useSidebar();
  const isCollapsed = state === "collapsed";

  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);

  useEffect(() => {
    checkBackendHealth().then(setBackendOnline);
  }, []);

  const primaryNav = [
    {
      label: "New Roadmap",
      path: "/app/generate",
      icon: PlusCircle,
      badge: "AI",
      activeMatch: (p: string) => p === "/app" || p === "/app/generate",
    },
    {
      label: "My Roadmaps",
      path: "/app/roadmaps",
      icon: FolderGit2,
      activeMatch: (p: string) => p.startsWith("/app/roadmaps") || p.startsWith("/app/roadmap/"),
    },
  ];

  const secondaryNav = [
    {
      label: "Settings",
      path: "/app/settings",
      icon: SettingsIcon,
      activeMatch: (p: string) => p.startsWith("/app/settings"),
    },
    {
      label: "API Credentials",
      path: "/app/settings",
      icon: Key,
      activeMatch: () => false,
    },
    {
      label: "Documentation",
      path: "/#features",
      icon: HelpCircle,
      activeMatch: () => false,
      external: true,
    },
  ];

  return (
    <Sidebar variant="inset" collapsible="icon">
      {/* Sidebar Header: Workspace / App Brand */}
      <SidebarHeader className="justify-between">
        <Link
          to="/app/generate"
          onClick={onNavigateMobile}
          className={cn(
            "flex items-center gap-3 overflow-hidden font-bold tracking-wider cursor-pointer select-none",
            isCollapsed && "justify-center w-full"
          )}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] bg-primary text-primary-foreground font-black shadow-[0_0_16px_rgba(212,61,23,0.4)]">
            <Terminal className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col leading-tight">
              <span className="font-mono text-sm font-extrabold text-foreground tracking-wider">
                AETHER
              </span>
              <span className="text-[10px] font-mono tracking-widest text-muted-foreground uppercase flex items-center gap-1">
                ROADMAP AI{" "}
                <Badge className="bg-accent text-accent-foreground border-primary/40 text-[8px] px-1 py-0 rounded-full font-mono">
                  v2.4
                </Badge>
              </span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleSidebar();
          }}
          className="hidden md:flex h-7 w-7 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors cursor-pointer"
          title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </SidebarHeader>

      {/* Sidebar Content with Primary & Secondary Groups */}
      <SidebarContent>
        {/* Primary Group */}
        <SidebarGroup>
          <SidebarGroupLabel>Platform</SidebarGroupLabel>
          <SidebarMenu>
            {primaryNav.map((item) => {
              const isActive = item.activeMatch(location.pathname);
              const Icon = item.icon;

              return (
                <SidebarMenuItem key={item.path}>
                  <Link
                    to={item.path}
                    onClick={onNavigateMobile}
                    className="block w-full text-decoration-none"
                  >
                    <SidebarMenuButton
                      isActive={isActive}
                      title={isCollapsed ? item.label : undefined}
                    >
                      <Icon
                        className={cn(
                          "h-4 w-4 shrink-0 transition-colors",
                          isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                        )}
                      />
                      {!isCollapsed && (
                        <div className="flex flex-1 items-center justify-between">
                          <span>{item.label}</span>
                          {item.badge && (
                            <Badge className="bg-accent text-accent-foreground border-primary/40 text-[9px] px-1.5 py-0.5 rounded-full font-mono">
                              {item.badge}
                            </Badge>
                          )}
                        </div>
                      )}
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>

        {/* Secondary Group */}
        <SidebarGroup>
          <SidebarGroupLabel>Secondary & System</SidebarGroupLabel>
          <SidebarMenu>
            {secondaryNav.map((item, idx) => {
              const isActive = item.activeMatch(location.pathname);
              const Icon = item.icon;

              return (
                <SidebarMenuItem key={idx}>
                  {item.external ? (
                    <a
                      href={item.path}
                      onClick={onNavigateMobile}
                      className="block w-full text-decoration-none"
                    >
                      <SidebarMenuButton title={isCollapsed ? item.label : undefined}>
                        <Icon className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
                        {!isCollapsed && <span>{item.label}</span>}
                      </SidebarMenuButton>
                    </a>
                  ) : (
                    <Link
                      to={item.path}
                      onClick={onNavigateMobile}
                      className="block w-full text-decoration-none"
                    >
                      <SidebarMenuButton
                        isActive={isActive}
                        title={isCollapsed ? item.label : undefined}
                      >
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0 transition-colors",
                            isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                          )}
                        />
                        {!isCollapsed && <span>{item.label}</span>}
                      </SidebarMenuButton>
                    </Link>
                  )}
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      {/* Sidebar Footer with System Status & User Profile */}
      <SidebarFooter>
        {!isCollapsed ? (
          <div className="space-y-3">
            {/* System Status Pill */}
            <Link
              to="/app/settings"
              onClick={onNavigateMobile}
              className="flex items-center justify-between px-3 py-2 rounded-[12px] bg-card border border-border font-mono text-[10px] cursor-pointer hover:border-primary/40 transition-colors block text-decoration-none"
            >
              <div className="flex items-center gap-1.5">
                <Activity className="h-3 w-3 text-primary" />
                <span className="text-muted-foreground">FastAPI Engine</span>
              </div>
              <Badge
                className={
                  backendOnline
                    ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-[9px] font-mono"
                    : "bg-accent text-accent-foreground border-primary/40 text-[9px] font-mono"
                }
              >
                {backendOnline ? "LIVE ONLINE" : "SIMULATION"}
              </Badge>
            </Link>

            {/* NavUser Component */}
            <div className="flex items-center justify-between p-2 rounded-[14px] border border-border bg-card">
              <Link
                to="/app/settings"
                onClick={onNavigateMobile}
                className="flex items-center gap-2.5 overflow-hidden cursor-pointer flex-1 text-decoration-none"
              >
                <Avatar src={user?.avatarUrl} fallback={user?.name || "U"} className="h-7 w-7 shrink-0" />
                <div className="flex flex-col text-left leading-tight font-mono overflow-hidden">
                  <span className="text-xs font-semibold text-foreground truncate">{user?.name || "User"}</span>
                  <span className="text-[10px] text-muted-foreground truncate">{user?.email}</span>
                </div>
              </Link>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  signout();
                  navigate("/signin");
                }}
                className="p-1.5 text-muted-foreground hover:text-red-500 hover:bg-muted rounded-lg transition-colors cursor-pointer"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3 py-2">
            <ThemeToggle />
            <Link
              to="/app/settings"
              onClick={onNavigateMobile}
              className="cursor-pointer block text-decoration-none"
            >
              <Avatar src={user?.avatarUrl} fallback={user?.name || "U"} className="h-7 w-7" />
            </Link>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
};
