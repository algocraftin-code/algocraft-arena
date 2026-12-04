import { apiFetch, setStoredToken } from "@/lib/api";
import type { AuthResponse, UserProfile } from "@/modules/auth/types";

export async function registerUser(username: string, email: string, password: string) {
  const res = await apiFetch<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, email, password }),
  });
  setStoredToken(res.accessToken);
  return res;
}

export async function loginUser(emailOrUsername: string, password: string) {
  const res = await apiFetch<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ emailOrUsername, password }),
  });
  setStoredToken(res.accessToken);
  return res;
}

export function fetchMe() {
  return apiFetch<UserProfile>("/auth/me", { auth: true });
}
