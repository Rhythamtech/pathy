import React from "react";
import type { UserRequirement } from "../types";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Terminal, Globe, Target, Layers } from "lucide-react";

interface RequirementSummaryCardProps {
  requirement: Partial<UserRequirement>;
}

export const RequirementSummaryCard: React.FC<RequirementSummaryCardProps> = ({
  requirement,
}) => {
  const levelColors: Record<string, string> = {
    beginner: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    intermediate: "bg-accent text-accent-foreground border-primary/40",
    advanced: "bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/30",
  };

  return (
    <Card className="border-border bg-card text-foreground shadow-xl rounded-[19px] overflow-hidden">
      <div className="flex items-center justify-between border-b border-border bg-card/60 px-4 py-3 font-mono text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-primary" />
          <span className="font-bold text-foreground uppercase tracking-wider">Requirement Payload</span>
        </div>
        <Badge variant="outline" className="text-[10px] border-border font-mono text-muted-foreground rounded-full">
          PREVIEW
        </Badge>
      </div>

      <CardContent className="p-6 space-y-6 font-mono text-sm">
        <div className="space-y-1.5">
          <span className="text-[11px] text-muted-foreground flex items-center gap-1.5 uppercase font-semibold tracking-wider">
            <Terminal className="h-3.5 w-3.5 text-primary" /> Target Topic
          </span>
          <p className="text-base font-extrabold text-foreground font-sans break-words">
            {requirement.topic || <span className="text-muted-foreground italic">Enter a learning goal...</span>}
          </p>
        </div>

        <div className="space-y-1.5 pt-3 border-t border-border">
          <span className="text-[10px] text-muted-foreground flex items-center gap-1 uppercase font-semibold tracking-wider">
            <Layers className="h-3.5 w-3.5 text-primary" /> Skill Level
          </span>
          <Badge
            className={`font-mono text-xs capitalize ${
              levelColors[requirement.current_level || "beginner"]
            }`}
          >
            {requirement.current_level || "beginner"}
          </Badge>
        </div>

        <div className="space-y-1.5 pt-3 border-t border-border">
          <span className="text-[10px] text-muted-foreground flex items-center gap-1 uppercase font-semibold tracking-wider">
            <Target className="h-3.5 w-3.5 text-primary" /> Desired Outcome
          </span>
          <p className="text-xs text-foreground font-sans leading-relaxed line-clamp-3">
            {requirement.target_outcome || (
              <span className="text-muted-foreground italic">Define your outcome target...</span>
            )}
          </p>
        </div>

        <div className="space-y-1.5 pt-3 border-t border-border">
          <span className="text-[10px] text-muted-foreground flex items-center gap-1 uppercase font-semibold tracking-wider">
            <Globe className="h-3.5 w-3.5 text-muted-foreground" /> Language
          </span>
          <p className="text-xs font-semibold text-foreground">
            {requirement.preferred_language || "English"}
          </p>
        </div>

        <div className="mt-4 rounded-[14px] bg-background p-3.5 border border-border text-[11px] text-muted-foreground leading-relaxed font-sans">
          ⚡ Multi-agent pipeline will execute YouTube creator discovery, Reddit review scraping, and syllabus extraction.
        </div>
      </CardContent>
    </Card>
  );
};
