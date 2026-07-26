import type { RoadmapRecord, RunRecord } from "../../types";
import { getSession } from "./auth";
import { generateMarkdown } from "./pipeline";

const ROADMAPS_KEY = "pathy_roadmaps";

export function getAllRoadmaps(): RoadmapRecord[] {
  try {
    const raw = localStorage.getItem(ROADMAPS_KEY);
    if (raw === null) return seedDemoRoadmaps();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return seedDemoRoadmaps();
    }
    return parsed;
  } catch {
    return seedDemoRoadmaps();
  }
}

export function getSavedRoadmaps(): Record<string, RoadmapRecord> {
  const list = getAllRoadmaps();
  const map: Record<string, RoadmapRecord> = {};
  list.forEach((r) => {
    map[r.id] = r;
  });
  return map;
}

export function getSavedRoadmapsList(): RoadmapRecord[] {
  return getRoadmaps();
}

export function getRoadmaps(userId?: string): RoadmapRecord[] {
  const all = getAllRoadmaps();
  if (!userId) {
    const session = getSession();
    if (!session) return all;
    return all.filter((r) => r.userId === session.id || r.userId === "demo_user");
  }
  return all.filter((r) => r.userId === userId || r.userId === "demo_user");
}

export function getRoadmap(id: string): RoadmapRecord | null {
  const all = getAllRoadmaps();
  return all.find((r) => r.id === id) || null;
}

export function deleteRoadmap(id: string): void {
  const all = getAllRoadmaps();
  const filtered = all.filter((r) => r.id !== id);
  localStorage.setItem(ROADMAPS_KEY, JSON.stringify(filtered));
}

export function deleteMultipleRoadmaps(ids: string[]): void {
  const all = getAllRoadmaps();
  const idSet = new Set(ids);
  const filtered = all.filter((r) => !idSet.has(r.id));
  localStorage.setItem(ROADMAPS_KEY, JSON.stringify(filtered));
}

export function saveRoadmapFromRun(run: RunRecord): RoadmapRecord | null {
  if (run.status !== "completed" || !run.roadmap) return null;

  const session = getSession();
  const userId = session ? session.id : "demo_user";

  const record: RoadmapRecord = {
    id: run.id,
    userId,
    title: run.roadmap.title,
    requirement: run.requirement,
    roadmap: run.roadmap,
    markdown: run.markdown || generateMarkdown(run.roadmap),
    rankingsTop: run.rankings,
    status: "completed",
    createdAt: run.createdAt,
    updatedAt: run.updatedAt,
  };

  const all = getAllRoadmaps();
  const existingIdx = all.findIndex((r) => r.id === record.id);
  if (existingIdx >= 0) {
    all[existingIdx] = record;
  } else {
    all.unshift(record);
  }

  localStorage.setItem(ROADMAPS_KEY, JSON.stringify(all));
  return record;
}

export function downloadMarkdown(content: string, filename: string): void {
  const blob = new Blob([content], { type: "text/markdown;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadJson(data: any, filename: string): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

export function seedDemoRoadmaps(): RoadmapRecord[] {
  const now = new Date().toISOString();
  const demoList: RoadmapRecord[] = [
    {
      id: "rm_demo_fastapi",
      userId: "demo_user",
      title: "FastAPI Production Agents - Learning Pathway",
      requirement: {
        topic: "FastAPI Production Agents",
        current_level: "intermediate",
        target_outcome: "Build high-performance AI agent microservices with FastAPI & Redis",
        weekly_hours: 10,
        preferred_language: "English",
      },
      roadmap: {
        title: "FastAPI Production Agents - Learning Pathway",
        selected_course: "FastAPI Masterclass: Production Microservices",
        selected_course_url: "https://youtube.com/@ArjanCodes",
        selected_course_reason: "Top score for clean architecture, async task queues, and Docker containerization.",
        evidence_note: "Consistently rated #1 on Reddit r/Python for building real-world FastAPI production apps.",
        topics: [
          {
            topic_number: 1,
            topic: "FastAPI Setup & Dependency Injection",
            learning_goal: "Master application structure, custom dependency providers, and configuration loading.",
            primary_course_focus: "Module 1: Modular Application Design",
            youtube_resource: {
              video_title: "FastAPI Dependency Injection Done Right",
              video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
              creator: "ArjanCodes",
              selection_reason: "In-depth guide on dependency injection patterns for testing and database sessions.",
            },
            practical_work: "Create a FastAPI template repo with Pydantic v2 settings, lifespan events, and CORS middleware.",
            completion_criteria: "Healthcheck endpoint returns 200 OK with system status metrics.",
          },
          {
            topic_number: 2,
            topic: "Async Agent Execution & Task Queues",
            learning_goal: "Connect FastAPI with Redis & Celery/RQ for long-running AI agent workflows.",
            primary_course_focus: "Module 2: Background Tasks & WebSockets",
            youtube_resource: {
              video_title: "Async FastAPI & Celery Background Workers",
              video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
              creator: "Tech With Tim",
              selection_reason: "Step-by-step tutorial on sending heavy tasks to background workers.",
            },
            practical_work: "Build an endpoint that enqueues an AI task and streams progress via WebSockets.",
            completion_criteria: "UI receives real-time progress updates without holding HTTP socket open.",
          },
          {
            topic_number: 3,
            topic: "LLM Guardrails & Structured Output",
            learning_goal: "Enforce strict JSON schema validation and prompt injection defenses.",
            primary_course_focus: "Module 3: Pydantic Schema Validation & Mocks",
            youtube_resource: {
              video_title: "Structured LLM Outputs with Pydantic in FastAPI",
              video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
              creator: "Jack Herrington",
              selection_reason: "Great practical breakdown of handling malformed AI outputs gracefully.",
            },
            practical_work: "Implement guardrail middleware that validates LLM JSON output against Pydantic models.",
            completion_criteria: "Malformed LLM outputs automatically trigger clean retry or fallback.",
          },
          {
            topic_number: 4,
            topic: "Production Dockerization & CI/CD",
            learning_goal: "Containerize FastAPI application with uvicorn and multi-stage Docker build.",
            primary_course_focus: "Module 4: Docker & Deployment Pipelines",
            youtube_resource: {
              video_title: "FastAPI Docker Image under 100MB",
              video_url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
              creator: "The Primeagen",
              selection_reason: "Best practices for multi-stage Docker builds and non-root runtime users.",
            },
            practical_work: "Deploy FastAPI container to Railway or Render with automated GitHub Actions.",
            completion_criteria: "Production container passes health check on cloud deployment URL.",
          },
        ],
      },
      markdown: "# FastAPI Production Agents - Learning Pathway\n\n...",
      rankingsTop: [
        {
          course_title: "FastAPI Masterclass: Production Microservices",
          score: 9.5,
          decision_reason: "Top score for clean architecture, async task queues, and Docker containerization.",
        },
        {
          course_title: "Python Web APIs with FastAPI & Redis",
          score: 8.8,
          decision_reason: "Great coverage of caching and database sessions.",
        },
        {
          course_title: "Complete FastAPI & Microservices",
          score: 7.9,
          decision_reason: "Good introductory material but lacks advanced background queue depth.",
        },
      ],
      status: "completed",
      createdAt: now,
      updatedAt: now,
    },
  ];

  try {
    localStorage.setItem(ROADMAPS_KEY, JSON.stringify(demoList));
  } catch {}
  return demoList;
}
