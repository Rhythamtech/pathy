import React from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { cn } from "../lib/utils";

interface ThemeToggleProps {
  variant?: "button" | "segmented";
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = "button",
  className,
}) => {
  const { theme, setTheme } = useTheme();

  if (variant === "segmented") {
    return (
      <div
        className={cn(
          "inline-flex items-center p-1 rounded-xl bg-muted/60 border border-border text-xs font-mono select-none",
          className
        )}
      >
        <button
          type="button"
          onClick={() => setTheme("light")}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer font-medium",
            theme === "light"
              ? "bg-card text-foreground shadow-sm font-semibold border border-border/50"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Sun className="h-3.5 w-3.5 text-amber-500" />
          <span>Light</span>
        </button>

        <button
          type="button"
          onClick={() => setTheme("dark")}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer font-medium",
            theme === "dark"
              ? "bg-card text-foreground shadow-sm font-semibold border border-border/50"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Moon className="h-3.5 w-3.5 text-orange-400" />
          <span>Dark</span>
        </button>

        <button
          type="button"
          onClick={() => setTheme("system")}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer font-medium",
            theme === "system"
              ? "bg-card text-foreground shadow-sm font-semibold border border-border/50"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          <Monitor className="h-3.5 w-3.5 text-sky-400" />
          <span>System</span>
        </button>
      </div>
    );
  }

  // Quick icon toggle button (switches light <-> dark)
  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const toggleTheme = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        "relative z-10 flex h-9 w-9 items-center justify-center rounded-[12px] border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-all shadow-sm cursor-pointer shrink-0 select-none",
        className
      )}
      title={`Switch to ${isDark ? "light" : "dark"} mode`}
      aria-label="Toggle theme"
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-amber-400 transition-transform duration-200 hover:rotate-45 shrink-0" />
      ) : (
        <Moon className="h-4 w-4 text-orange-500 transition-transform duration-200 hover:-rotate-12 shrink-0" />
      )}
    </button>
  );
};
