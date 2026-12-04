"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/modules/auth/hooks";
import {
  evaluateInterview,
  getProblem,
  runSamples,
  submitCode,
} from "@/modules/problem/api";
import type {
  InterviewSessionResponse,
  ProblemDetail,
  SubmissionResponse,
} from "@/modules/problem/types";

type Lang = "java" | "javascript" | "python";

export default function ProblemDetailPage() {
  const params = useParams<{ slug: string }>();
  const { user, refresh } = useAuth();
  const [problem, setProblem] = useState<ProblemDetail | null>(null);
  const [lang, setLang] = useState<Lang>("java");
  const [code, setCode] = useState("");
  const [explanation, setExplanation] = useState("");
  const [judgeResult, setJudgeResult] = useState<SubmissionResponse | null>(null);
  const [aiResult, setAiResult] = useState<InterviewSessionResponse | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!params?.slug) return;
    getProblem(params.slug)
      .then((p) => {
        setProblem(p);
        setCode(p.starterJava);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load problem"));
  }, [params?.slug]);

  function handleLanguageSwitch(next: Lang) {
    setLang(next);
    if (!problem) return;
    setCode(
      next === "java"
        ? problem.starterJava
        : next === "javascript"
          ? problem.starterJs
          : problem.starterPython
    );
  }

  async function handleAction(kind: "run" | "submit" | "interview") {
    if (!problem) return;
    if (!user) {
      setError("Please click 'Sign In / Join Arena' in the top bar first.");
      return;
    }
    setError(null);
    setBusy(kind);
    try {
      if (kind === "run") {
        setJudgeResult(await runSamples(problem.id, lang, code));
      } else if (kind === "submit") {
        const res = await submitCode(problem.id, lang, code);
        setJudgeResult(res);
        window.dispatchEvent(new Event("algocraft-auth"));
        await refresh();
      } else {
        setAiResult(await evaluateInterview(problem.id, lang, code, explanation));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Execution failed");
    } finally {
      setBusy(null);
    }
  }

  if (!problem && !error) {
    return <main className="mx-auto max-w-6xl px-4 py-12 text-slate-400">Loading problem...</main>;
  }

  if (!problem) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12">
        <p className="text-rose-300">{error}</p>
        <Link href="/" className="mt-4 inline-block text-sm text-sky-400 hover:underline">
          ← Back to Problems
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/" className="text-xs font-bold text-slate-400 hover:text-amber-300">
          ← All Problems
        </Link>
        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-bold text-slate-300">
          {problem.category} • {problem.difficulty}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left: Description & Samples */}
        <section className="space-y-5 rounded-3xl border border-slate-800 bg-slate-900/75 p-6">
          <h1 className="text-2xl font-black text-white">{problem.title}</h1>
          <p className="text-sm leading-relaxed text-slate-300">{problem.description}</p>

          <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
            <h2 className="text-xs font-extrabold tracking-wider text-slate-400 uppercase">
              Constraints
            </h2>
            <p className="mt-1.5 font-mono text-xs text-amber-200">{problem.constraintsText}</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs font-extrabold tracking-wider text-slate-400 uppercase">
              Sample Test Cases
            </h2>
            {problem.samples.map((s, idx) => (
              <div key={s.id} className="rounded-2xl border border-slate-800 bg-slate-950/80 p-4">
                <div className="text-[11px] font-bold text-slate-500">Sample #{idx + 1}</div>
                <pre className="mt-1.5 overflow-x-auto font-mono text-xs text-slate-200">
                  Input:{"\n"}
                  {s.inputData}
                </pre>
                <pre className="mt-2 overflow-x-auto font-mono text-xs text-emerald-300">
                  Expected: {s.expectedOutput}
                </pre>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Code Editor, Judge & AI Interviewer */}
        <section className="space-y-4">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5 rounded-xl border border-slate-800 bg-slate-950 p-1">
                {(["java", "javascript", "python"] as Lang[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => handleLanguageSwitch(l)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold uppercase transition ${
                      lang === l ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void handleAction("run")}
                  className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:border-slate-500 disabled:opacity-50"
                >
                  {busy === "run" ? "Running..." : "Run Samples"}
                </button>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void handleAction("submit")}
                  className="cursor-pointer rounded-xl bg-emerald-400 px-4 py-2 text-xs font-black text-slate-950 hover:brightness-110 disabled:opacity-50"
                >
                  {busy === "submit" ? "Judging..." : "Submit"}
                </button>
              </div>
            </div>

            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              rows={15}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-slate-100 outline-none focus:border-amber-400"
            />

            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder="Explain your approach for AI Interviewer (optional)..."
                className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-white outline-none focus:border-sky-400"
              />
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => void handleAction("interview")}
                className="cursor-pointer rounded-xl bg-gradient-to-r from-sky-400 to-violet-500 px-4 py-2.5 text-xs font-black text-slate-950 hover:brightness-110 disabled:opacity-50"
              >
                {busy === "interview" ? "Evaluating..." : "AI Mock Review"}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-950/50 p-3.5 text-xs font-semibold text-rose-200">
              {error}
            </div>
          )}

          {judgeResult && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/85 p-4">
              <div className="flex items-center justify-between">
                <span
                  className={`text-sm font-black ${
                    judgeResult.verdict === "ACCEPTED" ? "text-emerald-400" : "text-rose-400"
                  }`}
                >
                  {judgeResult.verdict}
                </span>
                <span className="font-mono text-xs text-slate-400">
                  {judgeResult.passedTests}/{judgeResult.totalTests} passed • {judgeResult.runtimeMs}ms
                </span>
              </div>
              <p className="mt-2 font-mono text-xs text-slate-300">{judgeResult.outputLog}</p>
            </div>
          )}

          {aiResult && (
            <div className="rounded-2xl border border-violet-500/40 bg-violet-950/25 p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold tracking-wider text-violet-300 uppercase">
                  {aiResult.aiPowered ? "Gemini AI Interviewer" : "Arena Interview Review"}
                </span>
                <span className="rounded-full bg-violet-400/20 px-3 py-1 text-xs font-black text-violet-200">
                  Score: {aiResult.score}/100
                </span>
              </div>
              <div className="mt-3 flex gap-4 font-mono text-xs text-sky-300">
                <span>Time: {aiResult.timeComplexity}</span>
                <span>Space: {aiResult.spaceComplexity}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">{aiResult.feedback}</p>
              <div className="mt-3 rounded-xl border border-violet-500/30 bg-slate-950/60 p-3 text-xs text-amber-200">
                <span className="font-bold">Follow-up:</span> {aiResult.followUpQuestion}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
