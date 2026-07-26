import React from "react";
import type { PipelineStepState } from "../types";
import { CheckCircle2, AlertCircle, Loader2, Circle } from "lucide-react";
import { cn } from "../lib/utils";

interface PipelineStepperProps {
  steps: PipelineStepState[];
}

export const PipelineStepper: React.FC<PipelineStepperProps> = ({ steps }) => {
  return (
    <div className="space-y-5 font-sans">
      <div className="flex items-center justify-between pb-3 border-b border-border font-mono text-xs text-muted-foreground">
        <span className="font-bold text-foreground uppercase tracking-wider">
          Pipeline Execution Stepper
        </span>
        <span className="text-primary">{steps.filter((s) => s.status === "done").length} / {steps.length} completed</span>
      </div>

      {/* Connected 1px vertical line */}
      <div className="relative pl-7 space-y-6 before:absolute before:left-3 before:top-3.5 before:bottom-3.5 before:w-[1px] before:bg-border">
        {steps.map((step, idx) => {
          const isDone = step.status === "done";
          const isActive = step.status === "active";
          const isError = step.status === "error";
          const isPending = step.status === "pending";

          return (
            <div key={step.key} className="relative group">
              {/* Node Circle */}
              <div
                className={cn(
                  "absolute -left-[2.1rem] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border bg-background transition-all duration-300 z-10",
                  isDone && "border-emerald-500 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 shadow-[0_0_10px_rgba(16,185,129,0.2)]",
                  isActive && "border-primary text-accent-foreground bg-accent animate-pulse shadow-[0_0_16px_rgba(212,61,23,0.4)]",
                  isError && "border-red-500 text-red-600 dark:text-red-400 bg-red-500/10",
                  isPending && "border-border text-muted-foreground bg-background"
                )}
              >
                {isDone && <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                {isActive && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
                {isError && <AlertCircle className="h-4 w-4 text-red-500" />}
                {isPending && <Circle className="h-2 w-2 fill-border text-border" />}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground font-semibold">0{idx + 1}.</span>
                  <h4
                    className={cn(
                      "text-sm font-semibold transition-colors",
                      isDone && "text-foreground",
                      isActive && "text-primary font-bold",
                      isError && "text-red-500",
                      isPending && "text-muted-foreground"
                    )}
                  >
                    {step.label}
                  </h4>
                </div>

                {step.detail && (
                  <p
                    className={cn(
                      "text-xs font-mono leading-relaxed pl-6",
                      isActive && "text-primary font-medium",
                      isDone && "text-muted-foreground",
                      isError && "text-red-500/90",
                      isPending && "text-muted-foreground/50"
                    )}
                  >
                    {step.detail}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
