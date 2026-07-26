import React from "react";
import type { RoadmapRecord } from "../types";
import { Badge } from "./ui/badge";
import { Card, CardContent } from "./ui/card";
import { Award, BookOpen, Calendar, Quote, ExternalLink, Layers } from "lucide-react";

interface RoadmapHeaderProps {
  record: RoadmapRecord;
}

export const RoadmapHeader: React.FC<RoadmapHeaderProps> = ({ record }) => {
  const { roadmap, requirement, createdAt } = record;

  const formattedDate = new Date(createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Card className="border-border bg-card text-foreground shadow-xl overflow-hidden rounded-[19px] space-y-0">
      <div className="border-b border-border bg-card/60 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Badge className="bg-accent text-accent-foreground border-primary/40 font-mono text-xs uppercase px-3 py-1 rounded-full">
            <Layers className="mr-1.5 h-3.5 w-3.5" />
            {requirement.current_level}
          </Badge>
        </div>

        <span className="text-xs font-mono text-muted-foreground flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5 text-primary" />
          Generated on {formattedDate}
        </span>
      </div>

      <CardContent className="p-6 space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl md:text-3xl font-extrabold text-foreground font-sans tracking-tight">
            {roadmap.title}
          </h1>
          <p className="text-sm text-muted-foreground font-sans leading-relaxed">
            Target Outcome: <span className="text-foreground">{requirement.target_outcome}</span>
          </p>
        </div>

        {/* Focus Course Banner */}
        <div className="rounded-[16px] border border-primary/40 bg-accent/40 p-5 space-y-3 shadow-md">
          <div className="flex items-center gap-2 text-accent-foreground font-semibold text-xs font-mono tracking-wider uppercase">
            <Award className="h-4 w-4 text-primary" />
            <span>Top-Ranked Primary Focus Course</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <a
              href={roadmap.selected_course_url || "#"}
              target="_blank"
              rel="noreferrer"
              className="group flex items-center gap-2 text-lg font-bold text-foreground hover:text-primary transition-colors"
            >
              <BookOpen className="h-5 w-5 text-primary shrink-0" />
              <span>{roadmap.selected_course}</span>
              <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary shrink-0 transition-colors" />
            </a>
          </div>

          <p className="text-xs text-foreground leading-relaxed font-sans">
            {roadmap.selected_course_reason}
          </p>

          {roadmap.evidence_note && (
            <div className="flex items-start gap-2 text-xs text-muted-foreground italic pt-2 border-t border-border">
              <Quote className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
              <span>"{roadmap.evidence_note}"</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
