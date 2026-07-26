import React from "react";
import type { CourseCandidate } from "../types";
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from "./ui/table";
import { Badge } from "./ui/badge";
import { BookOpen, ExternalLink } from "lucide-react";

interface SyllabusTableProps {
  courses: CourseCandidate[];
}

export const SyllabusTable: React.FC<SyllabusTableProps> = ({ courses }) => {
  return (
    <div className="space-y-3 font-sans">
      <div className="flex items-center gap-2 text-accent-foreground font-semibold text-xs font-mono tracking-wider uppercase">
        <BookOpen className="h-4 w-4 text-primary" />
        <span>Extracted Course Syllabi ({courses.length})</span>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-1/3">Course Title & Creator</TableHead>
            <TableHead>Modules / Key Topics</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {courses.map((c, idx) => (
            <TableRow key={idx}>
              <TableCell className="space-y-1 align-top">
                <a
                  href={c.url || "#"}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-foreground hover:text-primary flex items-center gap-1.5 transition-colors text-sm"
                >
                  <span>{c.title}</span>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                </a>
                <p className="text-xs font-mono text-muted-foreground">By {c.creator}</p>
              </TableCell>
              <TableCell className="align-top">
                {c.syllabus_topics && c.syllabus_topics.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {c.syllabus_topics.map((t, tidx) => (
                      <Badge
                        key={tidx}
                        className="bg-muted text-foreground border-border font-mono text-[11px] font-normal"
                      >
                        {t}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic">{c.detailed_syllabus || "Full syllabus extracted"}</p>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
