import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { RunRecord } from "../types";
import { Progress } from "./ui/progress";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Clock, Eye, RotateCcw, Activity } from "lucide-react";

interface RunProgressHeaderProps {
  run: RunRecord;
  onRetry?: () => void;
}

export const RunProgressHeader: React.FC<RunProgressHeaderProps> = ({ run, onRetry }) => {
  const navigate = useNavigate();
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (run.status !== "running") return;

    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [run.status]);

  const formatElapsed = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const statusColors = {
    running: "bg-accent text-accent-foreground border-primary/40 animate-pulse",
    completed: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
    failed: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/30",
  };

  return (
    <div className="space-y-4 rounded-[19px] border border-border bg-card p-6 shadow-xl text-foreground">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground border border-primary/30">
              <Activity className="h-4 w-4 text-primary" />
            </div>
            <h2 className="text-xl font-bold text-foreground font-sans tracking-tight">
              Aether Research Pipeline
            </h2>
            <Badge className={`font-mono text-xs ${statusColors[run.status]}`}>
              {run.status.toUpperCase()}
            </Badge>
          </div>
          <p className="text-xs font-mono text-muted-foreground">
            ID: <span className="text-foreground">{run.id}</span> • Topic:{" "}
            <span className="text-primary font-semibold">{run.requirement.topic}</span>
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 font-mono text-xs text-muted-foreground bg-background px-3.5 py-2 rounded-[14px] border border-border">
            <Clock className="h-3.5 w-3.5 text-primary" />
            <span>Elapsed:</span>
            <span className="font-bold text-foreground">{formatElapsed(elapsedSeconds)}</span>
          </div>

          {run.status === "completed" && (
            <Button
              onClick={() => navigate(`/app/roadmap/${run.id}`)}
              className="aether-btn-primary px-6 py-2 h-10 shadow-[0_0_16px_rgba(212,61,23,0.4)]"
            >
              <Eye className="mr-2 h-4 w-4" />
              View Roadmap
            </Button>
          )}

          {run.status === "failed" && (
            <Button
              onClick={onRetry || (() => navigate("/app/generate"))}
              variant="outline"
              className="border-red-500/40 text-red-500 hover:bg-red-500/10 rounded-[18px]"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Edit & Retry
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-2 pt-2">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="text-muted-foreground">Execution Progress</span>
          <span className="font-bold text-primary">{run.progress}%</span>
        </div>
        <Progress value={run.progress} />
      </div>
    </div>
  );
};
