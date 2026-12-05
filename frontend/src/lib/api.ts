export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api/v1";

const TOKEN_KEY = "algocraft_arena_token";
const WAKE_EVENT = "algocraft-wake-status";

export type WakeStatus = { waking: boolean; attempt: number; maxAttempts: number };

function emitWakeStatus(status: WakeStatus): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<WakeStatus>(WAKE_EVENT, { detail: status }));
}

export function subscribeWakeStatus(cb: (status: WakeStatus) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = (e: Event) => cb((e as CustomEvent<WakeStatus>).detail);
  window.addEventListener(WAKE_EVENT, handler);
  return () => window.removeEventListener(WAKE_EVENT, handler);
}

export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event("algocraft-auth"));
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { auth?: boolean } = {}
): Promise<T> {
  const { auth = false, headers, ...rest } = options;
  const reqHeaders = new Headers(headers);
  if (!reqHeaders.has("Content-Type") && rest.body) {
    reqHeaders.set("Content-Type", "application/json");
  }
  if (auth) {
    const token = getStoredToken();
    if (token) reqHeaders.set("Authorization", `Bearer ${token}`);
  }

  const method = (rest.method ?? "GET").toUpperCase();
  const isCloudGet = method === "GET" && !API_BASE.includes("localhost");
  const maxAttempts = isCloudGet ? 24 : 1;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        ...rest,
        headers: reqHeaders,
      });

      // Retry transient 502/503/504 cold-start gateway responses on cloud GETs
      if (isCloudGet && [502, 503, 504].includes(res.status) && attempt < maxAttempts) {
        emitWakeStatus({ waking: true, attempt, maxAttempts });
        await sleep(5000);
        continue;
      }

      emitWakeStatus({ waking: false, attempt: 0, maxAttempts });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(payload?.message || `Request failed (${res.status})`);
      }
      return payload as T;
    } catch (err) {
      const isNetworkError = err instanceof TypeError;
      if (isCloudGet && isNetworkError && attempt < maxAttempts) {
        emitWakeStatus({ waking: true, attempt, maxAttempts });
        await sleep(5000);
        continue;
      }
      emitWakeStatus({ waking: false, attempt: 0, maxAttempts });
      throw err;
    }
  }

  throw new Error("Server timed out while waking up");
}
