"use client";

import { useEffect, useState } from "react";
import { fetchLeaderboard, type LeaderboardEntry } from "@/modules/leaderboard/api";

export default function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard()
      .then((res) => setRows(res.items))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const topThree = rows.slice(0, 3);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <span className="font-mono text-[11px] tracking-[0.2em] text-orange-400 uppercase">
        — GLOBAL TELEMETRY RANKINGS
      </span>
      <h1 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
        Arena Leaderboard
      </h1>
      <p className="mt-2 text-sm text-slate-400">
        Top coders ranked by 1v1 ELO rating, coding streaks, and DSA XP.
      </p>

      {!loading && topThree.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {topThree.map((r, idx) => (
            <div
              key={r.userId}
              className={`rounded-2xl border p-5 ${
                idx === 0
                  ? "border-amber-400/60 bg-gradient-to-br from-amber-500/15 to-slate-900"
                  : idx === 1
                    ? "border-sky-400/40 bg-slate-900/90"
                    : "border-orange-500/40 bg-slate-900/90"
              }`}
            >
              <div className="flex items-center justify-between text-xs font-black">
                <span className="text-amber-300">
                  {idx === 0 ? "🥇 CHAMPION #1" : idx === 1 ? "🥈 RANK #2" : "🥉 RANK #3"}
                </span>
                <span className="text-orange-400">🔥 {r.currentStreak ?? 0}d</span>
              </div>
              <div className="mt-2 flex items-center gap-2 font-mono text-lg font-black text-white">
                <span>@{r.username}</span>
                {r.plan === "PRO" && (
                  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                    PRO 👑
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-4 text-xs text-slate-300">
                <span className="font-bold text-sky-300">{r.eloRating} ELO</span>
                <span>{r.xp} XP</span>
                <span className="text-emerald-300">{r.wins} Wins</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/75">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-950 text-xs font-bold text-slate-400 uppercase">
            <tr>
              <th className="px-5 py-3.5">Rank</th>
              <th className="px-5 py-3.5">Coder</th>
              <th className="px-5 py-3.5">ELO</th>
              <th className="px-5 py-3.5">Streak</th>
              <th className="px-5 py-3.5">XP</th>
              <th className="px-5 py-3.5">Solved</th>
              <th className="px-5 py-3.5">Wins</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-slate-400">
                  Loading leaderboard...
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.userId} className="hover:bg-slate-800/40">
                  <td className="px-5 py-3.5 font-mono font-black text-amber-300">#{r.rank}</td>
                  <td className="px-5 py-3.5 font-mono font-bold text-white">
                    <span>@{r.username}</span>
                    {r.plan === "PRO" && (
                      <span className="ml-2 rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-black text-amber-300">
                        PRO 👑
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-3.5 font-bold text-sky-300">{r.eloRating}</td>
                  <td className="px-5 py-3.5 font-bold text-orange-400">
                    🔥 {r.currentStreak ?? 0}d
                  </td>
                  <td className="px-5 py-3.5 text-slate-300">{r.xp}</td>
                  <td className="px-5 py-3.5 text-slate-300">{r.solvedCount}</td>
                  <td className="px-5 py-3.5 text-emerald-300">{r.wins}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
