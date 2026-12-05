import { API_BASE, apiFetch } from "@/lib/api";
import type { SubmissionResponse } from "@/modules/problem/types";

export interface BattlePlayerInfo {
  userId: number;
  username: string;
  eloRating: number;
}

export interface BattleRoomResponse {
  id: number;
  roomCode: string;
  status: string;
  vsBot: boolean;
  problemId: number;
  problemSlug: string;
  problemTitle: string;
  host: BattlePlayerInfo;
  guest: BattlePlayerInfo | null;
  winnerUserId: number | null;
  winnerUsername: string | null;
  startedAt: string | null;
  endedAt: string | null;
}

export interface BattleSubmitResponse {
  submission: SubmissionResponse;
  room: BattleRoomResponse;
  wonBattle: boolean;
}

export function listOpenBattles() {
  return apiFetch<{ items: BattleRoomResponse[]; count: number }>("/battles/open", {
    auth: true,
  });
}

export function createBattleRoom(problemId?: number) {
  return apiFetch<BattleRoomResponse>("/battles", {
    method: "POST",
    auth: true,
    body: JSON.stringify(problemId ? { problemId } : {}),
  });
}

export function getBattleRoom(roomCode: string) {
  return apiFetch<BattleRoomResponse>(`/battles/${encodeURIComponent(roomCode)}`, {
    auth: true,
  });
}

export function joinBattleRoom(roomCode: string) {
  return apiFetch<BattleRoomResponse>(`/battles/${encodeURIComponent(roomCode)}/join`, {
    method: "POST",
    auth: true,
  });
}

export function summonBotToBattle(roomCode: string) {
  return apiFetch<BattleRoomResponse>(`/battles/${encodeURIComponent(roomCode)}/vs-bot`, {
    method: "POST",
    auth: true,
  });
}

export function subscribeBattleRoom(
  roomCode: string,
  onRoom: (room: BattleRoomResponse) => void
): () => void {
  if (typeof window === "undefined" || typeof EventSource === "undefined") {
    return () => {};
  }
  const es = new EventSource(`${API_BASE}/battles/${encodeURIComponent(roomCode)}/stream`);
  es.addEventListener("room", (event) => {
    try {
      const parsed = JSON.parse((event as MessageEvent).data) as BattleRoomResponse;
      onRoom(parsed);
    } catch {
      // ignore malformed SSE frame
    }
  });
  return () => es.close();
}

export function submitBattleSolution(
  roomCode: string,
  language: string,
  sourceCode: string
) {
  return apiFetch<BattleSubmitResponse>(`/battles/${encodeURIComponent(roomCode)}/submit`, {
    method: "POST",
    auth: true,
    body: JSON.stringify({ language, sourceCode }),
  });
}
