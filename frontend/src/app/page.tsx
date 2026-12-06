"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import PointCloudTerrainCanvas from "@/components/telemetry/PointCloudTerrainCanvas";
import { PrecisionMeter } from "@/components/telemetry/PrecisionMeter";
import { SITE_CONFIG } from "@/config/siteConfig";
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
  const [activeClassId, setActiveClassId] = useState<string>("BLIND_75");
  const [activeLoadout, setActiveLoadout] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [wakeStatus, setWakeStatus] = useState<WakeStatus>({
    waking: false,
    attempt: 0,
    maxAttempts: 24,
  });
  const [retryTick, setRetryTick] = useState(0);
  const [briefScope, setBriefScope] = useState("Blind 75 Sprint");
  const [briefLang, setBriefLang] = useState("Java 21");
  const [briefTarget, setBriefTarget] = useState("");
  const [briefNotice, setBriefNotice] = useState<string | null>(null);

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

  function handleMissionBriefSubmit(e: FormEvent) {
    e.preventDefault();
    const cleaned = briefTarget.trim();
    if (!cleaned) {
      setBriefNotice("Enter your target interview goal or handle to prepare a scoped plan.");
      return;
    }
    setBriefNotice(
      `Mission scoped for "${cleaned}" (${briefScope} · ${briefLang}). Launch from the arena below.`
    );
  }

  const activePointClass =
    SITE_CONFIG.pointClasses.find((c) => c.id === activeClassId) ?? SITE_CONFIG.pointClasses[0];

  return (
    <main className="relative overflow-x-clip">
      {/* 1. POINT-CLOUD HERO */}
      <section className="relative border-b border-slate-800/80">
        <div className="pointer-events-none absolute inset-0 opacity-95">
          <PointCloudTerrainCanvas activeClassId={activeClassId} />
          <div className="absolute inset-0 bg-gradient-to-b from-[#060913]/45 via-transparent to-[#060913]" />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pt-16 lg:pb-16">
          {/* Top-right RTK-style Telemetry Readout */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 font-mono text-[11px] tracking-[0.18em] text-orange-400 uppercase">
              <span className="inline-block h-px w-6 bg-orange-500" />
              <span>{SITE_CONFIG.brand.kicker}</span>
            </div>

            <div className="hidden text-right font-mono text-[10px] leading-relaxed text-slate-400 md:block">
              <div className="flex items-center justify-end gap-1.5 text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span>SSE FIX · NEON LIVE</span>
              </div>
              <div>LANG JAVA / PY / JS · GEMINI AI</div>
              <div>
                NODES <span className="text-slate-200">{problems.length || 20}</span> · PTS{" "}
                <span className="text-slate-200">60</span>
              </div>
            </div>
          </div>

          <div className="relative max-w-4xl">
            <h1 className="font-display text-5xl font-bold leading-[0.96] tracking-tight text-white sm:text-7xl lg:text-[82px]">
              Bringing the coding arena to your{" "}
              <span className="text-orange-500">{SITE_CONFIG.brand.heroHighlight}</span>
            </h1>

            {/* Sparse crosshair reticle marker */}
            <div className="crosshair-mark absolute right-8 top-28 hidden sm:block" aria-hidden="true" />

            <p className="mt-6 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {SITE_CONFIG.brand.description}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/battle"
                className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-3 font-mono text-xs font-bold tracking-wider text-slate-950 uppercase transition hover:bg-orange-400"
              >
                START A 1V1 DUEL →
              </Link>
              <a
                href="#problems-arena"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0b1121]/90 px-5 py-3 font-mono text-xs font-semibold tracking-wider text-slate-200 uppercase transition hover:border-slate-500 hover:text-white"
              >
                INSPECT DSA MATRIX
              </a>
            </div>
          </div>

          {/* 4-Column Instrument Metric Console Strip */}
          <div className="mt-12 grid max-w-4xl grid-cols-2 overflow-hidden rounded-xl border border-slate-800 bg-[#090f1e]/90 backdrop-blur-sm sm:grid-cols-4">
            {SITE_CONFIG.heroMetrics.map((metric, idx) => (
              <div
                key={metric.label}
                className={`p-5 ${idx > 0 ? "border-t border-slate-800/80 sm:border-l sm:border-t-0" : ""}`}
              >
                <div className="font-display text-3xl font-bold tracking-tight text-white">
                  {metric.value}
                  <span className="ml-1 font-mono text-sm font-bold text-orange-400">
                    {metric.unit}
                  </span>
                </div>
                <div className="mt-1.5 text-xs text-slate-400">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. CAPABILITY CONSOLE CARDS + DAILY CHALLENGE */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] tracking-[0.2em] text-orange-400 uppercase">
              — MODULAR ARCHITECTURE
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
              Choose your mission.
            </h2>
          </div>
          <span className="font-mono text-xs text-slate-500">4 MODULES ACTIVE · CLOUD SYNC</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {SITE_CONFIG.capabilities.map((cap) => (
            <Link
              key={cap.code}
              href={cap.href}
              className="group flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0a1020]/90 p-5 transition hover:border-slate-600 hover:bg-[#0d152a]"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-orange-500/35 bg-orange-500/10 font-mono text-xs font-bold text-orange-400">
                    ◈
                  </span>
                  <span className="font-mono text-[11px] text-slate-500">{cap.code}</span>
                </div>
                <h3 className="font-display mt-5 text-xl font-bold text-white transition group-hover:text-orange-400">
                  {cap.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{cap.description}</p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-3">
                <span className="font-mono text-[10px] tracking-[0.15em] text-slate-500 uppercase">
                  PRECISION
                </span>
                <PrecisionMeter level={cap.precision} total={5} />
              </div>
            </Link>
          ))}
        </div>

        {daily && (
          <Link
            href={`/problems/${daily.slug}`}
            className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-orange-500/40 bg-[#0d1221] p-5 transition hover:border-orange-400"
          >
            <div className="flex items-center gap-4">
              <div className="crosshair-mark shrink-0" aria-hidden="true" />
              <div>
                <div className="font-mono text-[11px] font-bold tracking-[0.16em] text-orange-400 uppercase">
                  DAILY SURVEY TARGET • +25 BONUS XP &amp; STREAK
                </div>
                <div className="font-display mt-0.5 text-xl font-bold text-white">
                  #{daily.id} {daily.title}{" "}
                  <span className="ml-2 font-mono text-xs font-normal text-slate-400">
                    [{daily.category}]
                  </span>
                </div>
              </div>
            </div>
            <span className="rounded-lg bg-orange-500 px-4 py-2.5 font-mono text-xs font-bold tracking-wider text-slate-950 uppercase">
              SOLVE DAILY →
            </span>
          </Link>
        )}
      </section>

      {/* 3. INTERACTIVE TELEMETRY LOADOUT + POINT-CLOUD STACK CLASSIFIER */}
      <section id="telemetry-lab" className="border-y border-slate-800/80 bg-[#070b16]/85 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] tracking-[0.2em] text-orange-400 uppercase">
                — TELEMETRY LAB
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
                Classify the stack.
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-slate-400">
                Inspect every layer of AlgoCraft Arena from starter templates to Neon persistence. Toggle classes below to highlight regions in the 3D terrain.
              </p>
            </div>
            <span className="font-mono text-xs text-cyan-400">
              ACTIVE LAYER: {activePointClass.label.toUpperCase()}
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Live Point-Cloud Inspection Viewport */}
            <div className="relative min-h-[300px] overflow-hidden rounded-xl border border-slate-800 bg-[#050811] lg:col-span-7">
              <PointCloudTerrainCanvas activeClassId={activeClassId} compact />
              <div className="pointer-events-none absolute left-4 top-4 rounded-md border border-slate-800 bg-[#060913]/85 px-3 py-1.5 font-mono text-[10px] tracking-wider text-slate-300">
                ELEVATION MODEL · {activePointClass.share.toUpperCase()}
              </div>
              <div className="pointer-events-none absolute bottom-4 left-4 right-4 rounded-lg border border-slate-800/90 bg-[#060913]/90 p-3 font-mono text-xs text-slate-300">
                <span className="text-orange-400">{activePointClass.label}:</span>{" "}
                {activePointClass.focus}
              </div>
            </div>

            {/* Point Class Controls + Execution Pipeline */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              <div className="rounded-xl border border-slate-800 bg-[#0a1020] p-5">
                <div className="mb-3 flex items-center justify-between font-mono text-[11px] text-slate-400 uppercase">
                  <span>POINT CLASSES</span>
                  <span>FILTER LAYER</span>
                </div>
                <div className="space-y-2.5">
                  {SITE_CONFIG.pointClasses.map((pc) => {
                    const isSelected = pc.id === activeClassId;
                    return (
                      <button
                        key={pc.id}
                        type="button"
                        onClick={() => {
                          setActiveClassId(pc.id);
                          if (pc.id !== "AI_REVIEW") {
                            setLoading(true);
                            setSheet(pc.id);
                          }
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 text-left transition ${
                          isSelected
                            ? "border-orange-500/70 bg-orange-500/10 text-white"
                            : "border-slate-800 bg-[#060913] text-slate-300 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="h-2.5 w-2.5 rounded-xs"
                            style={{ backgroundColor: pc.color }}
                          />
                          <span className="text-xs font-semibold">{pc.label}</span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-400">{pc.share}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {SITE_CONFIG.pipelineSteps.map((st, idx) => (
                  <button
                    key={st.step}
                    type="button"
                    onClick={() => setActiveLoadout(idx)}
                    className={`cursor-pointer rounded-xl border p-3.5 text-left transition ${
                      activeLoadout === idx
                        ? "border-cyan-400/60 bg-[#0d1629]"
                        : "border-slate-800 bg-[#0a1020] hover:border-slate-700"
                    }`}
                  >
                    <div className="font-mono text-[10px] tracking-wider text-orange-400">
                      {st.step}
                    </div>
                    <div className="mt-1 text-xs font-bold text-white">{st.title}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. DSA PROBLEM ARENA CONSOLE MATRIX */}
      <section id="problems-arena" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[11px] tracking-[0.2em] text-orange-400 uppercase">
              — PROBLEM TELEMETRY MATRIX
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
              DSA Problem Arena
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {SHEETS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setLoading(true);
                    setSheet(s.id);
                  }}
                  className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                    sheet === s.id
                      ? "border-cyan-400 bg-cyan-400/15 text-cyan-300"
                      : "border-slate-800 bg-[#0a1020] text-slate-400 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-1.5 rounded-lg border border-slate-800 bg-[#0a1020] p-1 font-mono text-xs">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setDifficulty(d);
                }}
                className={`cursor-pointer rounded-md px-3 py-1.5 font-bold transition ${
                  difficulty === d
                    ? "bg-orange-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {wakeStatus.waking && loading && (
          <div className="mb-4 flex items-center gap-3 rounded-xl border border-orange-500/40 bg-orange-950/25 p-4 font-mono text-xs text-orange-200">
            <span className="h-2.5 w-2.5 animate-ping rounded-full bg-orange-400" />
            <span>
              Waking up cloud arena backend... Auto-retrying {wakeStatus.attempt}/
              {wakeStatus.maxAttempts}
            </span>
          </div>
        )}

        {error && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/40 bg-rose-950/35 p-4 text-sm text-rose-200">
            <span>
              {error} —{" "}
              {API_BASE.includes("localhost")
                ? "Ensure Spring Boot backend is running on port 8080."
                : "Backend server may be waking up (~60s)."}
            </span>
            <button
              type="button"
              onClick={handleRetry}
              className="cursor-pointer rounded-lg bg-orange-500 px-3.5 py-1.5 font-mono text-xs font-bold text-slate-950"
            >
              RETRY
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-2.5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-20 animate-pulse rounded-xl border border-slate-800 bg-[#0a1020]" />
            ))}
          </div>
        ) : (
          <div className="grid gap-3">
            {problems.map((p) => (
              <Link
                key={p.id}
                href={`/problems/${p.slug}`}
                className="group flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800/90 bg-[#0a1020]/90 p-5 transition hover:border-orange-500/60 hover:bg-[#0d152a]"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-xs text-slate-500">
                      N-{String(p.id).padStart(2, "0")}
                    </span>
                    <h3 className="font-display text-lg font-bold text-white transition group-hover:text-orange-400">
                      {p.title}
                    </h3>
                    {p.pro && (
                      <span className="rounded border border-orange-500/40 bg-orange-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-orange-300">
                        PRO
                      </span>
                    )}
                  </div>
                  <p className="mt-1 font-mono text-xs text-slate-400">
                    {p.category} · {p.sheet.replace("_", " ")}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span
                    className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-bold ${
                      p.difficulty === "EASY"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : p.difficulty === "MEDIUM"
                          ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                          : "border-rose-500/30 bg-rose-500/10 text-rose-300"
                    }`}
                  >
                    {p.difficulty}
                  </span>
                  <span className="font-mono text-xs font-bold text-cyan-400 transition group-hover:translate-x-1">
                    SOLVE →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 5. SECTORS COVERAGE GRID */}
      <section className="border-t border-slate-800/80 bg-[#070b16]/75 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] tracking-[0.2em] text-orange-400 uppercase">
                — CORE TOPICS MAPPED
              </span>
              <h2 className="font-display mt-2 text-2xl font-bold text-white sm:text-4xl">
                Domains we cover.
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-500">8 PATTERNS TRACKED</span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SITE_CONFIG.sectors.map((sec) => (
              <div
                key={sec.code}
                className="rounded-xl border border-slate-800 bg-[#0a1020] p-4"
              >
                <div className="font-mono text-[10px] text-slate-500">{sec.code}</div>
                <div className="mt-3 text-sm font-semibold text-white">{sec.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. PHILOSOPHY & PROJECT MISSION BRIEF ENDING */}
      <section className="border-t border-slate-800/80 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="font-mono text-[11px] tracking-[0.2em] text-orange-400 uppercase">
                — ABOUT ALGOCRAFT ARENA
              </span>
              <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-5xl">
                {SITE_CONFIG.philosophy.heading}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-400">
                {SITE_CONFIG.philosophy.body}
              </p>

              <blockquote className="mt-8 border-l-2 border-orange-500 pl-5 font-display text-lg font-medium leading-snug text-white sm:text-2xl">
                {SITE_CONFIG.philosophy.quote}
              </blockquote>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#0a1020] p-6 lg:col-span-6">
              <span className="font-mono text-[10px] tracking-[0.18em] text-orange-400 uppercase">
                MISSION BRIEF · QUICK SPRINT PLANNER
              </span>
              <h3 className="font-display mt-2 text-2xl font-bold text-white">
                Brief your next session.
              </h3>
              <form onSubmit={handleMissionBriefSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="brief-target" className="block font-mono text-[11px] text-slate-400">
                    TARGET COMPANY / SPRINT GOAL
                  </label>
                  <input
                    id="brief-target"
                    type="text"
                    value={briefTarget}
                    onChange={(e) => setBriefTarget(e.target.value)}
                    placeholder="e.g. Blind 75 before backend interview"
                    className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#060913] px-3.5 py-2.5 text-sm text-white focus:border-orange-500"
                  />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="brief-scope" className="block font-mono text-[11px] text-slate-400">
                      SHEET FOCUS
                    </label>
                    <select
                      id="brief-scope"
                      value={briefScope}
                      onChange={(e) => setBriefScope(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2.5 text-sm text-white focus:border-orange-500"
                    >
                      <option>Blind 75 Sprint</option>
                      <option>Striver Hard Top</option>
                      <option>1v1 @algo_bot Speedrun</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="brief-lang" className="block font-mono text-[11px] text-slate-400">
                      JUDGE LANGUAGE
                    </label>
                    <select
                      id="brief-lang"
                      value={briefLang}
                      onChange={(e) => setBriefLang(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-800 bg-[#060913] px-3 py-2.5 text-sm text-white focus:border-orange-500"
                    >
                      <option>Java 21</option>
                      <option>Python 3</option>
                      <option>JavaScript</option>
                    </select>
                  </div>
                </div>

                {briefNotice && (
                  <p className="rounded-lg border border-cyan-500/35 bg-cyan-950/30 p-3 font-mono text-xs text-cyan-200">
                    {briefNotice}
                  </p>
                )}

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    className="cursor-pointer rounded-lg bg-orange-500 px-5 py-2.5 font-mono text-xs font-bold tracking-wider text-slate-950 uppercase transition hover:bg-orange-400"
                  >
                    SET SPRINT BRIEF
                  </button>
                  <Link
                    href="/battle"
                    className="rounded-lg border border-slate-700 px-5 py-2.5 font-mono text-xs font-bold tracking-wider text-slate-200 uppercase transition hover:border-slate-500"
                  >
                    ENTER 1V1 ARENA →
                  </Link>
                </div>
              </form>
            </div>
          </div>

          {/* Grounded Footer */}
          <footer className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-6 font-mono text-[11px] text-slate-500">
            <span>ALGOCRAFT ARENA · SPRING BOOT 4 · NEXT.JS 16 · NEON POSTGRESQL</span>
            <div className="flex flex-wrap gap-5">
              <Link href="/battle" className="hover:text-slate-300">
                1V1 BATTLE
              </Link>
              <Link href="/leaderboard" className="hover:text-slate-300">
                LEADERBOARD
              </Link>
              <Link href="/pricing" className="hover:text-orange-400">
                PRO PLAN
              </Link>
              <a
                href="https://github.com/algocraftin-code/algocraft-arena"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-slate-300"
              >
                GITHUB
              </a>
            </div>
          </footer>
        </div>
      </section>
    </main>
  );
}
