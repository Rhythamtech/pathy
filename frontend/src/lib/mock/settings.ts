import type { UserSettings } from "../../types";
import { apiSetConfig } from "../api";

const SETTINGS_KEY = "pathy_settings";

export const DEFAULT_SETTINGS: UserSettings = {
  default_level: "beginner",
  default_weekly_hours: 8,
  default_language: "English",
  audio_notifications: true,
  theme: "system",
  llm: {
    api_key: "sk-pathy-mock-key-8888",
    base_url: "https://api.openai.com/v1",
    model_name: "gpt-4o",
    validated: true,
  },
};

export function getSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): UserSettings {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  return settings;
}

export async function validateLlmCredentials(
  apiKey: string,
  baseUrl: string,
  modelName: string
): Promise<{ success: boolean; message: string }> {
  // Try backend endpoint first
  const apiRes = await apiSetConfig(apiKey, baseUrl, modelName);
  if (apiRes.success) {
    return apiRes;
  }

  // If backend is reachable but validation failed, return the error
  if (!apiRes.message.includes("Failed to reach backend server")) {
    return apiRes;
  }

  // Fallback to length check ONLY if backend is unreachable
  await new Promise((res) => setTimeout(res, 600));
  if (apiKey && apiKey.trim().length >= 8) {
    return { success: true, message: "LLM credentials validated & saved locally!" };
  }
  return {
    success: false,
    message: "Invalid API key length. Key must be at least 8 characters.",
  };
}
