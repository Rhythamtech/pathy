import React from "react";
import { Badge } from "./ui/badge";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  badgeText?: string;
  children?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  badgeText,
  children,
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border mb-8 font-sans">
      <div className="space-y-1.5">
        <div className="flex items-center gap-3">
          {badgeText && (
            <Badge className="bg-accent text-accent-foreground border-primary/40 font-mono text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-full">
              {badgeText}
            </Badge>
          )}
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-foreground font-sans">
            {title}
          </h1>
        </div>
        {subtitle && (
          <p className="text-sm text-muted-foreground font-normal leading-relaxed max-w-2xl">
            {subtitle}
          </p>
        )}
      </div>
      {children && <div className="flex items-center gap-3">{children}</div>}
    </div>
  );
};
