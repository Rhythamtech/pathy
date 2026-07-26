import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";

interface SheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  side?: "left" | "right";
}

export const Sheet: React.FC<SheetProps> = ({
  isOpen,
  onClose,
  title,
  children,
  side = "left",
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm animate-in fade-in-0 duration-200"
        onClick={onClose}
      />

      <div
        className={cn(
          "relative z-50 flex flex-col w-72 bg-card border-border p-6 shadow-2xl transition-transform duration-300 ease-out border-r",
          side === "left" ? "left-0" : "right-0 ml-auto border-l border-r-0"
        )}
      >
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-border">
          {title ? (
            <h2 className="text-sm font-mono font-bold tracking-wider text-foreground uppercase">{title}</h2>
          ) : (
            <div />
          )}
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};
