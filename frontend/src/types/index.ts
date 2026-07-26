export type Level = "beginner" | "intermediate" | "advanced";

export interface UserRequirement {
  topic: string;
  current_level: Level;
  target_outcome: string;
  weekly_hours?: number;
  preferred_language: string;
}

export interface Creator {
  name: string;
  channel_url?: string;
}

export interface CourseCandidate {
  title: string;
  url?: string;
  creator?: string;
  syllabus_topics: string[];
  detailed_syllabus?: string;
}

export interface ReviewResult {
  course_title: string;
  summary?: string;
  sentiment?: "positive" | "mixed" | "negative";
}

export interface RankingItem {
  course_title: string;
  score: number; // 0-10
  decision_reason: string;
}

export interface YoutubeResource {
  video_title: string;
  video_url: string;
  creator: string;
  selection_reason: string;
}

export interface RoadmapTopic {
  topic_number: number;
  topic: string;
  learning_goal: string;
  primary_course_focus: string;
  youtube_resource: YoutubeResource;
  practical_work: string;
  completion_criteria: string;
}

export interface FinalRoadmap {
  title: string;
  selected_course: string;
  selected_course_url: string;
  selected_course_reason: string;
  evidence_note: string;
  topics: RoadmapTopic[];
}

export type RunStepKey =
  | "creators"
  | "courses"
  | "reviews"
  | "rank"
  | "syllabus"
  | "roadmap";

export type StepStatus = "pending" | "active" | "done" | "error";

export interface PipelineStepState {
  key: RunStepKey;
  label: string;
  status: StepStatus;
  detail?: string;
}

export interface RunRecord {
  id: string;
  status: "running" | "completed" | "failed";
  requirement: UserRequirement;
  steps: PipelineStepState[];
  progress: number; // 0-100
  creators: Creator[];
  courses: CourseCandidate[];
  reviews: ReviewResult[];
  rankings: RankingItem[];
  selected_course?: CourseCandidate;
  roadmap?: FinalRoadmap;
  markdown?: string;
  error?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RoadmapRecord {
  id: string;
  userId: string;
  title: string;
  requirement: UserRequirement;
  roadmap: FinalRoadmap;
  markdown: string;
  rankingsTop?: RankingItem[];
  status: "completed";
  createdAt: string;
  updatedAt: string;
}

export interface UserSession {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
}

export interface UserSettings {
  default_level: Level;
  default_weekly_hours?: number;
  default_language: string;
  audio_notifications?: boolean;
  theme: "light" | "dark" | "system";
  llm: {
    api_key: string; // store masked in UI; localStorage only for mock
    base_url: string;
    model_name: string;
    validated: boolean;
  };
}
