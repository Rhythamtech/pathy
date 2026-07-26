import type {
  UserRequirement,
  RunRecord,
  PipelineStepState,
  FinalRoadmap,
} from "../../types";
import { saveRoadmapFromRun } from "./roadmaps";
import { checkBackendHealth, apiGenerateStream } from "../api";

const RUNS_KEY = "pathy_runs";

const runEventEmitter = new EventTarget();

export function getRuns(): Record<string, RunRecord> {
  try {
    const raw = localStorage.getItem(RUNS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function getRun(id: string): RunRecord | null {
  const runs = getRuns();
  return runs[id] || null;
}

export function saveRun(run: RunRecord): void {
  const runs = getRuns();
  runs[run.id] = run;
  localStorage.setItem(RUNS_KEY, JSON.stringify(runs));
  runEventEmitter.dispatchEvent(new CustomEvent(`run_${run.id}`, { detail: run }));
}

export function cancelRun(runId: string): void {
  const run = getRun(runId);
  if (run && run.status === "running") {
    run.status = "failed";
    run.error = "Run cancelled by user.";
    saveRun(run);
  }
}

export function subscribeToRun(
  runId: string,
  callback: (run: RunRecord) => void
): () => void {
  const handler = (e: Event) => {
    const customEvent = e as CustomEvent<RunRecord>;
    if (customEvent.detail) {
      callback(customEvent.detail);
    }
  };
  runEventEmitter.addEventListener(`run_${runId}`, handler);

  const existing = getRun(runId);
  if (existing) {
    callback(existing);
  }

  return () => {
    runEventEmitter.removeEventListener(`run_${runId}`, handler);
  };
}

export function generateMarkdown(roadmap: FinalRoadmap): string {
  let md = `# ${roadmap.title}\n\n`;
  md += `## Selected Course\n`;
  md += `**[${roadmap.selected_course}](${roadmap.selected_course_url})**\n\n`;
  md += `${roadmap.selected_course_reason}\n\n`;
  md += `> ${roadmap.evidence_note}\n\n`;
  md += `## Topic-by-Topic Roadmap\n\n`;

  roadmap.topics.forEach((t) => {
    md += `### Topic ${t.topic_number}: ${t.topic}\n\n`;
    md += `**Goal:** ${t.learning_goal}\n\n`;
    md += `**Primary course focus:** ${t.primary_course_focus}\n\n`;
    md += `**One YouTube resource:** [${t.youtube_resource.video_title}](${t.youtube_resource.video_url}) by ${t.youtube_resource.creator}\n\n`;
    md += `**Why this resource:** ${t.youtube_resource.selection_reason}\n\n`;
    md += `**Practical work:** ${t.practical_work}\n\n`;
    md += `**Done when:** ${t.completion_criteria}\n\n`;
  });

  return md;
}

export function startRun(requirement: UserRequirement): string {
  const runId = "run_" + Math.random().toString(36).substring(2, 9);
  const now = new Date().toISOString();

  const initialSteps: PipelineStepState[] = [
    { key: "creators", label: "Discovering YouTube creators", status: "pending" },
    { key: "courses", label: "Researching creator-led courses and cohorts", status: "pending" },
    { key: "reviews", label: "Checking public reviews on Reddit", status: "pending" },
    { key: "rank", label: "Ranking course candidates using weighted rubric", status: "pending" },
    { key: "syllabus", label: "Extracting syllabus for top-ranked course", status: "pending" },
    { key: "roadmap", label: "Building personalized roadmap & selecting YouTube resources", status: "pending" },
  ];

  const initialRun: RunRecord = {
    id: runId,
    status: "running",
    requirement,
    steps: initialSteps,
    progress: 0,
    creators: [],
    courses: [],
    reviews: [],
    rankings: [],
    createdAt: now,
    updatedAt: now,
  };

  saveRun(initialRun);

  executePipeline(runId, requirement);

  return runId;
}

async function executePipeline(runId: string, requirement: UserRequirement) {
  let run = getRun(runId);
  if (!run) return;

  const isBackendHealthy = await checkBackendHealth();

  if (!isBackendHealthy) {
    run.status = "failed";
    run.error = "FastAPI backend server is unreachable. Please start the backend server with `uv run python server.py` on http://localhost:7777";
    saveRun({ ...run });
    return;
  }

  run.steps[0].status = "active";
  run.steps[0].detail = "Connecting to live FastAPI multi-agent engine...";
  saveRun({ ...run });

  try {
    await apiGenerateStream(requirement, (event) => {
      let currentRun = getRun(runId);
      if (!currentRun) return;

      if (event.step_index !== undefined) {
        const idx = event.step_index;
        if (currentRun.steps[idx]) {
          currentRun.steps[idx].status = "active";
          currentRun.steps[idx].detail = event.message || currentRun.steps[idx].label;
          if (idx > 0 && currentRun.steps[idx - 1]) {
            currentRun.steps[idx - 1].status = "done";
          }
          currentRun.progress = Math.min(95, Math.round(((idx + 1) / 6) * 100));
          saveRun({ ...currentRun });
        }
      }

      if (event.roadmap) {
        currentRun = getRun(runId)!;
        currentRun.steps.forEach((s) => (s.status = "done"));
        currentRun.roadmap = event.roadmap;
        currentRun.markdown = event.markdown || generateMarkdown(event.roadmap);
        currentRun.progress = 100;
        currentRun.status = "completed";
        saveRun({ ...currentRun });
        saveRoadmapFromRun(currentRun);
      }

      if (event.error) {
        currentRun = getRun(runId)!;
        currentRun.status = "failed";
        currentRun.error = event.error;
        saveRun({ ...currentRun });
      }
    });
  } catch (err: any) {
    let currentRun = getRun(runId);
    if (currentRun) {
      currentRun.status = "failed";
      currentRun.error = err?.message || "Failed to reach FastAPI backend server. Ensure backend server is running on http://localhost:7777";
      saveRun({ ...currentRun });
    }
  }
}
