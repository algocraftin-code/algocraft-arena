import { apiFetch } from "@/lib/api";

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  eloRating: number;
  xp: number;
  solvedCount: number;
  wins: number;
}

export function fetchLeaderboard() {
  return apiFetch<{ items: LeaderboardEntry[]; count: number }>("/leaderboard");
}
