import React, { useState } from "react";
import type { RoadmapTopic } from "../types";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import {
  CheckSquare,
  Square,
  Video,
  ExternalLink,
  Target,
  BookOpen,
  Code,
  CheckCircle2,
} from "lucide-react";
import { cn } from "../lib/utils";

interface RoadmapTopicCardProps {
  roadmapId: string;
  topic: RoadmapTopic;
}

export const RoadmapTopicCard: React.FC<RoadmapTopicCardProps> = ({ roadmapId, topic }) => {
  const storageKey = `pathy_done_${roadmapId}_${topic.topic_number}`;

  const [isDone, setIsDone] = useState<boolean>(() => {
    try {
      return localStorage.getItem(storageKey) === "true";
    } catch {
      return false;
    }
  });

  const toggleDone = () => {
    const next = !isDone;
    setIsDone(next);
    try {
      localStorage.setItem(storageKey, String(next));
    } catch {}
  };

  return (
    <Card
      className={cn(
        "rounded-[19px] border transition-all duration-200 overflow-hidden shadow-xl",
        isDone
          ? "border-emerald-500/30 bg-emerald-950/10 dark:bg-emerald-950/20"
          : "border-border bg-card hover:border-primary/40"
      )}
    >
      <div className="flex items-center justify-between p-6 border-b border-border bg-card/60">
        <div className="flex items-center gap-3">
          <Badge className="bg-accent text-accent-foreground border-primary/40 font-mono font-bold text-xs px-3 py-1 rounded-full">
            TOPIC 0{topic.topic_number}
          </Badge>
          <h3 className="text-base font-bold text-foreground font-sans tracking-tight">
            {topic.topic}
          </h3>
        </div>

        <button
          onClick={toggleDone}
          className={cn(
            "flex items-center gap-2 rounded-[14px] border px-3.5 py-1.5 font-mono text-xs transition-colors cursor-pointer",
            isDone
              ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold"
              : "border-border bg-background text-muted-foreground hover:text-foreground hover:border-primary/30"
          )}
        >
          {isDone ? (
            <>
              <CheckSquare className="h-4 w-4 text-emerald-500" />
              <span>Completed</span>
            </>
          ) : (
            <>
              <Square className="h-4 w-4 text-muted-foreground" />
              <span>Mark done</span>
            </>
          )}
        </button>
      </div>

      <CardContent className="p-6 space-y-5 font-sans text-sm">
        <div className="space-y-1.5">
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 font-semibold">
            <Target className="h-3.5 w-3.5 text-primary" /> Learning Goal
          </span>
          <p className="text-foreground leading-relaxed font-medium">{topic.learning_goal}</p>
        </div>

        <div className="space-y-1.5 pt-3 border-t border-border">
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 font-semibold">
            <BookOpen className="h-3.5 w-3.5 text-primary" /> Primary Course Focus
          </span>
          <p className="text-xs text-foreground font-mono bg-background px-3.5 py-2 rounded-[12px] border border-border inline-block">
            {topic.primary_course_focus}
          </p>
        </div>

        <div className="rounded-[16px] border border-primary/30 bg-accent/40 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-accent-foreground font-semibold text-xs font-mono tracking-wider uppercase">
              <Video className="h-4 w-4 text-primary" />
              <span>Curated YouTube Video Resource</span>
            </div>
            <span className="text-[11px] font-mono text-muted-foreground">By {topic.youtube_resource.creator}</span>
          </div>

          <a
            href={topic.youtube_resource.video_url}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-2 font-bold text-foreground hover:text-primary transition-colors text-sm"
          >
            <span>{topic.youtube_resource.video_title}</span>
            <ExternalLink className="h-3.5 w-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
          </a>

          <p className="text-xs text-muted-foreground italic leading-relaxed">
            "{topic.youtube_resource.selection_reason}"
          </p>
        </div>

        <div className="space-y-1.5 pt-3 border-t border-border">
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 font-semibold">
            <Code className="h-3.5 w-3.5 text-primary" /> Practical Hands-on Work
          </span>
          <p className="text-xs text-foreground leading-relaxed">{topic.practical_work}</p>
        </div>

        <div className="space-y-1.5 pt-3 border-t border-border">
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Completion Criteria (Done When)
          </span>
          <p className="text-xs font-mono text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3.5 py-2.5 rounded-[12px] border border-emerald-500/30">
            ✓ {topic.completion_criteria}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};
