import type { UserSession } from "../../types";
import { apiSignin, apiSignup } from "../api";

const SESSION_KEY = "pathy_session";

export function getSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserSession;
  } catch {
    return null;
  }
}

export function signin(email: string, name?: string, password?: string): UserSession {
  const session: UserSession = {
    id: "usr_" + Math.random().toString(36).substring(2, 9),
    email: email.trim(),
    name: name?.trim() || email.split("@")[0] || "User",
    avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(email)}`,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));

  // Async call backend auth endpoint silently
  apiSignin(email, password || "password123").catch(() => {});

  return session;
}

export function signup(name: string, email: string, password?: string): UserSession {
  const session = signin(email, name, password);
  apiSignup(name, email, password || "password123").catch(() => {});
  return session;
}

export function signout(): void {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem("pathy_token");
}
