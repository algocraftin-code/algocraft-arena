import { apiFetch } from "@/lib/api";

export interface LeaderboardEntry {
  rank: number;
  userId: number;
  username: string;
  plan: string;
  eloRating: number;
  xp: number;
  solvedCount: number;
  wins: number;
  currentStreak: number;
  bestStreak: number;
}

export function fetchLeaderboard() {
  return apiFetch<{ items: LeaderboardEntry[]; count: number }>("/leaderboard");
}
