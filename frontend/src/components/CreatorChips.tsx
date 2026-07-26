import React from "react";
import type { Creator } from "../types";
import { Badge } from "./ui/badge";
import { ExternalLink, Video } from "lucide-react";

interface CreatorChipsProps {
  creators: Creator[];
}

export const CreatorChips: React.FC<CreatorChipsProps> = ({ creators }) => {
  return (
    <div className="space-y-3 font-sans">
      <div className="flex items-center gap-2 text-accent-foreground font-semibold text-xs font-mono tracking-wider uppercase">
        <Video className="h-4 w-4 text-primary" />
        <span>Discovered YouTube Creators ({creators.length})</span>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {creators.map((c, idx) => (
          <a
            key={idx}
            href={c.channel_url}
            target="_blank"
            rel="noreferrer"
            className="group"
          >
            <Badge
              variant="outline"
              className="bg-background border-border text-foreground hover:border-primary/50 hover:bg-accent/40 font-mono text-xs px-3.5 py-1.5 rounded-full transition-all duration-200 flex items-center gap-2"
            >
              <span className="font-bold text-primary">{c.name}</span>
              <ExternalLink className="h-3 w-3 text-muted-foreground group-hover:text-primary transition-colors" />
            </Badge>
          </a>
        ))}
      </div>
    </div>
  );
};
