import * as React from "react";
import { cn } from "../../lib/utils";

interface SidebarContextType {
  state: "expanded" | "collapsed";
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  toggleSidebar: () => void;
}

const SidebarContext = React.createContext<SidebarContextType | undefined>(undefined);

export function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}

export const SidebarProvider = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & {
    defaultOpen?: boolean;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
  }
>(({ className, defaultOpen = true, open: openProp, onOpenChange, children, ...props }, ref) => {
  const [openState, setOpenState] = React.useState(defaultOpen);
  const [openMobile, setOpenMobile] = React.useState(false);

  const open = openProp ?? openState;
  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const openState = typeof value === "function" ? value(open) : value;
      if (onOpenChange) {
        onOpenChange(openState);
      } else {
        setOpenState(openState);
      }
    },
    [onOpenChange, open]
  );

  const toggleSidebar = React.useCallback(() => {
    setOpen((prev) => !prev);
  }, [setOpen]);

  const state = open ? "expanded" : "collapsed";

  return (
    <SidebarContext.Provider value={{ state, openMobile, setOpenMobile, toggleSidebar }}>
      <div
        ref={ref}
        className={cn("flex min-h-screen w-full bg-background text-foreground", className)}
        {...props}
      >
        {children}
      </div>
    </SidebarContext.Provider>
  );
});
SidebarProvider.displayName = "SidebarProvider";

export const Sidebar = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"aside"> & {
    collapsible?: "offcanvas" | "icon" | "none";
    variant?: "default" | "inset";
  }
>(({ className, collapsible = "icon", variant = "inset", children, ...props }, ref) => {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed" && collapsible === "icon";

  return (
    <aside
      ref={ref}
      data-state={state}
      data-variant={variant}
      className={cn(
        "group relative flex flex-col bg-background text-foreground transition-all duration-300 ease-in-out select-none z-20 shrink-0 border-r border-border/80",
        isCollapsed ? "w-16" : "w-64",
        className
      )}
      {...props}
    >
      {children}
    </aside>
  );
});
Sidebar.displayName = "Sidebar";

export const SidebarHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex h-16 items-center px-4 border-b border-border/80", className)}
    {...props}
  />
));
SidebarHeader.displayName = "SidebarHeader";

export const SidebarContent = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex-1 overflow-y-auto p-3 space-y-6 font-sans", className)}
    {...props}
  />
));
SidebarContent.displayName = "SidebarContent";

export const SidebarFooter = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("p-3 border-t border-border/80 bg-background", className)}
    {...props}
  />
));
SidebarFooter.displayName = "SidebarFooter";

export const SidebarGroup = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("space-y-1.5", className)} {...props} />
));
SidebarGroup.displayName = "SidebarGroup";

export const SidebarGroupLabel = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => {
  const { state } = useSidebar();
  if (state === "collapsed") return null;

  return (
    <div
      ref={ref}
      className={cn(
        "px-3 pb-1 text-[10px] font-mono font-bold tracking-widest text-muted-foreground uppercase",
        className
      )}
      {...props}
    />
  );
});
SidebarGroupLabel.displayName = "SidebarGroupLabel";

export const SidebarMenu = React.forwardRef<
  HTMLUListElement,
  React.ComponentProps<"ul">
>(({ className, ...props }, ref) => (
  <ul ref={ref} className={cn("space-y-1 font-sans", className)} {...props} />
));
SidebarMenu.displayName = "SidebarMenu";

export const SidebarMenuItem = React.forwardRef<
  HTMLLIElement,
  React.ComponentProps<"li">
>(({ className, ...props }, ref) => (
  <li ref={ref} className={cn("relative", className)} {...props} />
));
SidebarMenuItem.displayName = "SidebarMenuItem";

export const SidebarMenuButton = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div"> & {
    isActive?: boolean;
    size?: "default" | "sm" | "lg";
  }
>(({ className, isActive = false, size = "default", children, ...props }, ref) => {
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  return (
    <div
      ref={ref}
      data-active={isActive}
      className={cn(
        "group relative flex w-full items-center gap-3 rounded-[12px] px-3 py-2 text-xs font-mono font-medium transition-all duration-200 cursor-pointer select-none",
        isActive
          ? "bg-accent text-accent-foreground border border-primary/50 font-semibold shadow-[0_0_14px_rgba(212,61,23,0.25)]"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
        size === "sm" && "py-1.5 px-2.5 text-[11px]",
        size === "lg" && "py-2.5 px-3.5 text-sm",
        isCollapsed && "justify-center px-0 py-2",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});
SidebarMenuButton.displayName = "SidebarMenuButton";

export const SidebarInset = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"main">
>(({ className, ...props }, ref) => (
  <main
    ref={ref}
    className={cn(
      "relative flex min-h-screen flex-1 flex-col overflow-hidden bg-background p-3 md:p-4",
      className
    )}
  >
    <div className="flex flex-1 flex-col overflow-hidden rounded-[19px] border border-border bg-card shadow-2xl">
      {props.children}
    </div>
  </main>
));
SidebarInset.displayName = "SidebarInset";

export const SidebarTrigger = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<"button">
>(({ className, onClick, ...props }, ref) => {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      ref={ref}
      type="button"
      onClick={(e) => {
        toggleSidebar();
        if (onClick) onClick(e);
      }}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-[10px] border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground hover:border-primary/40 transition-colors shadow-sm cursor-pointer",
        className
      )}
      {...props}
    />
  );
});
SidebarTrigger.displayName = "SidebarTrigger";
