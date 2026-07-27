import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { RunRecord } from "../types";
import { getRun, subscribeToRun, startRun } from "../lib/mock/pipeline";
import { PageHeader } from "../components/PageHeader";
import { RunProgressHeader } from "../components/RunProgressHeader";
import { PipelineStepper } from "../components/PipelineStepper";
import { CreatorChips } from "../components/CreatorChips";
import { SyllabusTable } from "../components/SyllabusTable";
import { RankingTable } from "../components/RankingTable";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Terminal, AlertTriangle, Sparkles, ArrowRight } from "lucide-react";
import confetti from "canvas-confetti";
import { toast } from "sonner";
import { playTingSound } from "../lib/sound";
import { ApiCredentialsModal } from "../components/ApiCredentialsModal";

export const Run: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [run, setRun] = useState<RunRecord | null>(null);
  const [showCredentialsModal, setShowCredentialsModal] = useState(false);

  useEffect(() => {
    if (!id) return;
    let playedCompletion = false;

    const unsub = subscribeToRun(id, (updatedRun) => {
      setRun({ ...updatedRun });

      if (updatedRun.status === "completed" && !playedCompletion) {
        playedCompletion = true;
        confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
        playTingSound();
      } else if (updatedRun.status === "failed") {
        const err = updatedRun.error?.toLowerCase() || "";
        if (err.includes("connection error") || err.includes("api") || err.includes("credentials")) {
          setShowCredentialsModal(true);
        }
      }
    });

    const initial = getRun(id);
    if (initial) {
      setRun({ ...initial });
      if (initial.status === "completed") {
        playedCompletion = true;
      } else if (initial.status === "failed") {
        const err = initial.error?.toLowerCase() || "";
        if (err.includes("connection error") || err.includes("api") || err.includes("credentials")) {
          setShowCredentialsModal(true);
        }
      }
    }

    return () => unsub();
  }, [id]);

  if (!run) {
    return (
      <div className="space-y-6 font-sans">
        <PageHeader title="Run Not Found" subtitle="Could not locate the requested run ID." />
        <Card className="p-8 text-center border-border bg-card text-foreground space-y-4 shadow-xl">
          <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto" />
          <p className="text-sm font-mono text-muted-foreground">Invalid or expired run identifier: {id}</p>
          <Button onClick={() => navigate("/app/generate")} className="aether-btn-primary px-6">
            Start New Run
          </Button>
        </Card>
      </div>
    );
  }

  const handleRetry = () => {
    const newRunId = startRun(run.requirement);
    toast.success("Retrying pipeline execution...");
    navigate(`/app/run/${newRunId}`);
  };

  return (
    <div className="space-y-8 font-sans">
      <PageHeader
        title={`Research Pipeline: ${run.requirement.topic}`}
        subtitle="Multi-agent execution in progress. Real-time creator discovery, syllabus parsing, Reddit community sentiment scraping, and weighted course ranking."
        badgeText="Live Execution"
      />

      <RunProgressHeader run={run} onRetry={handleRetry} />

      {run.status === "failed" && (
        <Card className="border-red-500/40 bg-red-950/20 p-5 rounded-[19px] space-y-2 font-mono text-xs">
          <div className="flex items-center gap-2 text-red-500 font-bold">
            <AlertTriangle className="h-4 w-4" />
            <span>Pipeline Failed: {run.error || "Unexpected failure during step processing"}</span>
          </div>
          <div className="text-muted-foreground">
            {run.error?.toLowerCase().includes("connection error") || run.error?.toLowerCase().includes("api") || run.error?.toLowerCase().includes("credentials") ? (
              <div className="flex items-center gap-3 mt-3">
                <span>Your API credentials might be invalid or unreachable.</span>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setShowCredentialsModal(true)}
                  className="h-8 text-xs font-bold"
                >
                  Update Credentials
                </Button>
              </div>
            ) : (
              <p>Note: If topic was set to "fail", this is a simulated error path testing system resilience.</p>
            )}
          </div>
        </Card>
      )}

      {run.status === "completed" && (
        <Card className="border-primary/50 bg-accent/40 p-6 rounded-[19px] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
          <div className="space-y-1">
            <Badge className="bg-accent text-accent-foreground border-primary/40 font-mono text-xs uppercase rounded-full">
              ✨ SUCCESSFUL EXECUTION
            </Badge>
            <h3 className="text-lg font-bold text-foreground">Roadmap Ready for Review</h3>
            <p className="text-xs text-muted-foreground">
              Personalized pathway generated with curated YouTube video resources per module.
            </p>
          </div>
          <Button
            onClick={() => navigate(`/app/roadmap/${run.id}`)}
            className="aether-btn-primary px-7 py-5 h-12 text-sm font-bold shadow-[0_0_20px_rgba(212,61,23,0.4)] shrink-0"
          >
            <span>Open Roadmap</span>
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4">
          <Card className="p-6 border-border bg-card rounded-[19px] shadow-xl">
            <PipelineStepper steps={run.steps} />
          </Card>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <Card className="p-6 border-border bg-card rounded-[19px] space-y-6 shadow-xl">
            <div className="flex items-center gap-2 border-b border-border pb-3 text-xs font-mono font-bold text-foreground uppercase tracking-wider">
              <Terminal className="h-4 w-4 text-primary" />
              <span>Realtime Execution Context Data</span>
            </div>

            {run.creators && run.creators.length > 0 && (
              <div className="space-y-4">
                <CreatorChips creators={run.creators} />
              </div>
            )}

            {run.courses && run.courses.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-border">
                <SyllabusTable courses={run.courses} />
              </div>
            )}

            {run.rankings && run.rankings.length > 0 && (
              <div className="space-y-4 pt-4 border-t border-border">
                <RankingTable rankings={run.rankings} />
              </div>
            )}

            {!run.creators?.length && !run.courses?.length && (
              <div className="py-12 text-center text-xs font-mono text-muted-foreground space-y-2">
                <Sparkles className="h-6 w-6 text-primary mx-auto animate-pulse" />
                <p>Initializing agentic web search & scraping models...</p>
              </div>
            )}
          </Card>
        </div>
      </div>

      {showCredentialsModal && (
        <ApiCredentialsModal 
          onClose={() => setShowCredentialsModal(false)}
          onSuccess={() => {
            setShowCredentialsModal(false);
            handleRetry();
          }}
        />
      )}
    </div>
  );
};
