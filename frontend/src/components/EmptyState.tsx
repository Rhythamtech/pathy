import React from "react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Sparkles, Database } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
  secondaryActionText?: string;
  onSecondaryAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
  secondaryActionText,
  onSecondaryAction,
}) => {
  return (
    <Card className="flex flex-col items-center justify-center p-12 text-center border-border bg-card text-foreground shadow-xl rounded-[19px] space-y-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-[18px] bg-accent text-accent-foreground border border-primary/40 shadow-[0_0_20px_rgba(212,61,23,0.25)]">
        <Sparkles className="h-8 w-8 text-primary" />
      </div>

      <div className="space-y-2 max-w-md">
        <h3 className="text-xl font-bold text-foreground font-sans tracking-tight">{title}</h3>
        <p className="text-xs text-muted-foreground font-sans leading-relaxed">{description}</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        {actionText && onAction && (
          <Button
            onClick={onAction}
            className="aether-btn-primary px-6 py-2.5 h-11 shadow-[0_0_16px_rgba(212,61,23,0.4)] text-xs font-mono"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {actionText}
          </Button>
        )}

        {secondaryActionText && onSecondaryAction && (
          <Button
            onClick={onSecondaryAction}
            variant="outline"
            className="aether-btn-secondary px-5 py-2.5 h-11 text-xs font-mono"
          >
            <Database className="mr-2 h-4 w-4 text-primary" />
            {secondaryActionText}
          </Button>
        )}
      </div>
    </Card>
  );
};
