"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { API_BASE, subscribeWakeStatus, type WakeStatus } from "@/lib/api";
import { getDailyChallenge, listProblems } from "@/modules/problem/api";
import type { ProblemSummary } from "@/modules/problem/types";

const DIFFICULTIES = ["ALL", "EASY", "MEDIUM", "HARD"];
const SHEETS = [
  { id: "ALL", label: "All Sheets" },
  { id: "ALGOCRAFT_CORE", label: "Core 10" },
  { id: "BLIND_75", label: "Blind 75" },
  { id: "STRIVER_TOP", label: "Striver Top" },
];

export default function HomePage() {
  const [problems, setProblems] = useState<ProblemSummary[]>([]);
  const [daily, setDaily] = useState<ProblemSummary | null>(null);
  const [difficulty, setDifficulty] = useState("ALL");
  const [sheet, setSheet] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [wakeStatus, setWakeStatus] = useState<WakeStatus>({
    waking: false,
    attempt: 0,
    maxAttempts: 24,
  });
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    getDailyChallenge()
      .then(setDaily)
      .catch(() => {});
    return subscribeWakeStatus(setWakeStatus);
  }, []);

  const handleRetry = useCallback(() => {
    setLoading(true);
    setError(null);
    setRetryTick((n) => n + 1);
  }, []);

  useEffect(() => {
    let active = true;
    listProblems(
      difficulty === "ALL" ? undefined : difficulty,
      sheet === "ALL" ? undefined : sheet
    )
      .then((res) => {
        if (active) {
          setProblems(res.items);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Failed to load problems");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [difficulty, sheet, retryTick]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <section className="mb-10 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 via-[#0a1020] to-slate-950 p-8">
        <span className="inline-block rounded-full border border-amber-400/35 bg-amber-400/10 px-3.5 py-1 text-xs font-extrabold tracking-widest text-amber-300 uppercase">
          Spring Boot 4 + Next.js • Modular Arena
        </span>
        <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
          Code, Battle 1v1, &amp; Ace{" "}
          <span className="text-amber-400">AI Interviews</span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-slate-400 sm:text-base">
          Compile real Java, JavaScript, and Python solutions, challenge friends in ELO-rated
          coding duels, and get instant Big-O + FAANG feedback from Gemini AI.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/battle"
            className="rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 text-sm font-black text-slate-950 transition hover:brightness-110"
          >
            Start 1v1 Battle
          </Link>
          <Link
            href="/leaderboard"
            className="rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:border-slate-500"
          >
            View Leaderboard
          </Link>
        </div>
      </section>

      {daily && (
        <Link
          href={`/problems/${daily.slug}`}
          className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-500/40 bg-gradient-to-r from-orange-950/50 via-amber-950/35 to-slate-900 p-5 transition hover:border-amber-400"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/20 text-2xl">
              🔥
            </span>
            <div>
              <div className="text-xs font-black tracking-widest text-amber-300 uppercase">
                Today&apos;s Daily Challenge • +25 Bonus XP &amp; Streak
              </div>
              <div className="mt-0.5 text-lg font-black text-white">
                #{daily.id} {daily.title}{" "}
                <span className="ml-2 text-xs font-bold text-slate-400">({daily.category})</span>
              </div>
            </div>
          </div>
          <span className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950">
            Solve Daily →
          </span>
        </Link>
      )}

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-white">DSA Problem Arena</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SHEETS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setSheet(s.id);
                }}
                className={`cursor-pointer rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                  sheet === s.id
                    ? "border-sky-400 bg-sky-400/15 text-sky-300"
                    : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex gap-2 rounded-xl border border-slate-800 bg-slate-900 p-1">
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => {
                setLoading(true);
                setDifficulty(d);
              }}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                difficulty === d
                  ? "bg-amber-400 text-slate-950"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {wakeStatus.waking && loading && (
        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-amber-400/40 bg-amber-950/35 p-4 text-sm text-amber-200">
          <span className="h-2.5 w-2.5 animate-ping rounded-full bg-amber-400" />
          <span>
            Waking up cloud arena server (first visit after idle takes ~1–2 min)... Auto-retrying{" "}
            {wakeStatus.attempt}/{wakeStatus.maxAttempts}
          </span>
        </div>
      )}

      {error && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-sm text-rose-200">
          <span>
            {error} —{" "}
            {API_BASE.includes("localhost")
              ? "Ensure Spring Boot backend is running on port 8080."
              : "Backend server may be waking up from sleep (~60s on free tier)."}
          </span>
          <button
            type="button"
            onClick={handleRetry}
            className="cursor-pointer rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 transition hover:brightness-110"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-2xl bg-slate-900/70" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3">
          {problems.map((p) => (
            <Link
              key={p.id}
              href={`/problems/${p.slug}`}
              className="group flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-amber-400/50 hover:bg-slate-900"
            >
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-slate-500">#{p.id}</span>
                  <h3 className="text-lg font-bold text-white group-hover:text-amber-300">
                    {p.title}
                  </h3>
                  {p.pro && (
                    <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[10px] font-black text-amber-300">
                      PRO 👑
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs font-medium text-slate-400">
                  {p.category} • {p.sheet.replace("_", " ")}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                    p.difficulty === "EASY"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : p.difficulty === "MEDIUM"
                        ? "bg-amber-500/15 text-amber-300"
                        : "bg-rose-500/15 text-rose-300"
                  }`}
                >
                  {p.difficulty}
                </span>
                <span className="text-sm font-bold text-sky-400 group-hover:translate-x-0.5 transition">
                  Solve →
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
