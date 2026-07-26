import React from "react";
import type { RankingItem } from "../types";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "./ui/table";
import { Badge } from "./ui/badge";
import { Trophy, Star } from "lucide-react";
import { cn } from "../lib/utils";

interface RankingTableProps {
  rankings: RankingItem[];
}

export const RankingTable: React.FC<RankingTableProps> = ({ rankings }) => {
  const getRankBadge = (index: number) => {
    if (index === 0) return <span className="text-xl">🥇</span>;
    if (index === 1) return <span className="text-xl">🥈</span>;
    if (index === 2) return <span className="text-xl">🥉</span>;
    return <span className="font-mono text-sm text-muted-foreground font-bold">#{index + 1}</span>;
  };

  const getScoreColor = (score: number) => {
    if (score >= 8) return "bg-accent text-accent-foreground border-primary/40";
    if (score >= 6) return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30";
    return "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30";
  };

  return (
    <div className="space-y-3 font-sans">
      <div className="flex items-center gap-2 text-accent-foreground font-semibold text-xs font-mono tracking-wider uppercase">
        <Trophy className="h-4 w-4 text-primary" />
        <span>Ranked Course Candidates (Weighted Rubric)</span>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-16 text-center">Rank</TableHead>
            <TableHead className="w-1/3">Course Title</TableHead>
            <TableHead className="w-28 text-center">Score</TableHead>
            <TableHead>Decision Rationale</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rankings.map((item, idx) => (
            <TableRow
              key={idx}
              className={cn(idx === 0 && "bg-accent/20 border-l-2 border-l-primary")}
            >
              <TableCell className="text-center font-bold">{getRankBadge(idx)}</TableCell>
              <TableCell className="font-sans font-semibold text-foreground">
                {item.course_title}
                {idx === 0 && (
                  <Badge className="ml-2 bg-primary/20 text-accent-foreground border-primary/40 text-[10px]">
                    SELECTED
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-center">
                <Badge className={`font-mono font-bold text-xs ${getScoreColor(item.score)}`}>
                  <Star className="mr-1 h-3 w-3 fill-current" />
                  {item.score.toFixed(1)} / 10
                </Badge>
              </TableCell>
              <TableCell className="text-xs text-muted-foreground font-sans leading-relaxed">
                {item.decision_reason}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
