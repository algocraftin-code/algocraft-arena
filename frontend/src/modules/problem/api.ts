import { apiFetch } from "@/lib/api";
import type {
  InterviewSessionResponse,
  ProblemDetail,
  ProblemSummary,
  SubmissionResponse,
} from "@/modules/problem/types";

export function listProblems(difficulty?: string, sheet?: string) {
  const params = new URLSearchParams();
  if (difficulty) params.set("difficulty", difficulty);
  if (sheet) params.set("sheet", sheet);
  const qs = params.toString() ? `?${params.toString()}` : "";
  return apiFetch<{ items: ProblemSummary[]; count: number }>(`/problems${qs}`);
}

export function getDailyChallenge() {
  return apiFetch<ProblemSummary>("/problems/daily");
}

export function getProblem(slug: string) {
  return apiFetch<ProblemDetail>(`/problems/${encodeURIComponent(slug)}`);
}

export function runSamples(problemId: number, language: string, sourceCode: string) {
  return apiFetch<SubmissionResponse>("/submissions/run", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ problemId, language, sourceCode }),
  });
}

export function submitCode(problemId: number, language: string, sourceCode: string) {
  return apiFetch<SubmissionResponse>("/submissions", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ problemId, language, sourceCode }),
  });
}

export function evaluateInterview(
  problemId: number,
  language: string,
  sourceCode: string,
  explanation: string
) {
  return apiFetch<InterviewSessionResponse>("/interviews", {
    method: "POST",
    auth: true,
    body: JSON.stringify({ problemId, language, sourceCode, explanation }),
  });
}
