import type { UserRequirement, UserSession } from "../types";
import { getSettings } from "./mock/settings";

export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:7777";

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_URL}/status`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

export async function apiSignin(email: string, password?: string): Promise<UserSession | null> {
  try {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: password || "password123" }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.access_token) {
      localStorage.setItem("pathy_token", data.access_token);
    }
    return {
      id: String(data.user.id),
      email: data.user.email,
      name: data.user.full_name || email.split("@")[0],
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
    };
  } catch {
    return null;
  }
}

export async function apiSignup(name: string, email: string, password?: string): Promise<UserSession | null> {
  try {
    const res = await fetch(`${API_URL}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: password || "password123", full_name: name }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.access_token) {
      localStorage.setItem("pathy_token", data.access_token);
    }
    return {
      id: String(data.user.id),
      email: data.user.email,
      name: data.user.full_name || name,
      avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
    };
  } catch {
    return null;
  }
}

export async function ensureAuthToken(): Promise<string | null> {
  let token = localStorage.getItem("pathy_token");

  if (token) {
    try {
      const res = await fetch(`${API_URL}/api/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        return token;
      }
    } catch {}
    localStorage.removeItem("pathy_token");
  }

  try {
    const loginRes = await apiSignin("sample@mail.com", "password123");
    if (loginRes) return localStorage.getItem("pathy_token");
    const signupRes = await apiSignup("Pathy User", "sample@mail.com", "password123");
    if (signupRes) return localStorage.getItem("pathy_token");
  } catch {}

  return localStorage.getItem("pathy_token");
}

export async function apiGetConfig() {
  try {
    const res = await fetch(`${API_URL}/api/config`);
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function apiSetConfig(apiKey: string, baseUrl: string, modelName: string) {
  try {
    const res = await fetch(`${API_URL}/api/config`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: apiKey, base_url: baseUrl, model_name: modelName }),
    });
    const data = await res.json();
    if (!res.ok) {
      return { success: false, message: data.detail || "Validation failed" };
    }
    return { success: true, message: data.message || "Credentials updated" };
  } catch (err: any) {
    return { success: false, message: err?.message || "Failed to reach backend server" };
  }
}

export async function apiGenerateStream(
  requirement: UserRequirement,
  onEvent: (event: any) => void
): Promise<void> {
  const token = await ensureAuthToken();
  const settings = getSettings();
  if (settings?.llm?.api_key && settings?.llm?.api_key.length >= 8) {
    try {
      await apiSetConfig(settings.llm.api_key, settings.llm.base_url, settings.llm.model_name);
    } catch {}
  }
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}/api/generate`, {
    method: "POST",
    headers,
    body: JSON.stringify(requirement),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.detail || `Server returned HTTP ${res.status}`);
  }

  const reader = res.body?.getReader();
  if (!reader) return;

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.trim()) {
        try {
          const parsed = JSON.parse(line);
          onEvent(parsed);
        } catch {}
      }
    }
  }

  if (buffer.trim()) {
    try {
      onEvent(JSON.parse(buffer));
    } catch {}
  }
}
