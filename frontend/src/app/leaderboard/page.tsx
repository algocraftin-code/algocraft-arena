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

  return (
    <main className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-3xl font-black text-white">Arena Leaderboard</h1>
      <p className="mt-1 text-sm text-slate-400">
        Top coders ranked by 1v1 ELO rating and DSA problem-solving XP.
      </p>

      <div className="mt-6 overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/75">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 bg-slate-950 text-xs font-bold text-slate-400 uppercase">
            <tr>
              <th className="px-5 py-3.5">Rank</th>
              <th className="px-5 py-3.5">Coder</th>
              <th className="px-5 py-3.5">ELO</th>
              <th className="px-5 py-3.5">XP</th>
              <th className="px-5 py-3.5">Solved</th>
              <th className="px-5 py-3.5">Wins</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-8 text-center text-slate-400">
                  Loading leaderboard...
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.userId} className="hover:bg-slate-800/40">
                  <td className="px-5 py-3.5 font-mono font-black text-amber-300">#{r.rank}</td>
                  <td className="px-5 py-3.5 font-mono font-bold text-white">@{r.username}</td>
                  <td className="px-5 py-3.5 font-bold text-sky-300">{r.eloRating}</td>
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
