export interface SampleCase {
  id: number;
  inputData: string;
  expectedOutput: string;
}

export interface ProblemSummary {
  id: number;
  slug: string;
  title: string;
  difficulty: string;
  category: string;
  sheet: string;
  pro: boolean;
}

export interface ProblemDetail extends ProblemSummary {
  description: string;
  constraintsText: string;
  starterJava: string;
  starterJs: string;
  starterPython: string;
  samples: SampleCase[];
}

export interface SubmissionResponse {
  id: number;
  problemId: number;
  language: string;
  verdict: string;
  passedTests: number;
  totalTests: number;
  runtimeMs: number;
  outputLog: string;
}

export interface InterviewSessionResponse {
  id: number;
  problemId: number;
  language: string;
  verdict: string;
  score: number;
  timeComplexity: string;
  spaceComplexity: string;
  feedback: string;
  followUpQuestion: string;
  aiPowered: boolean;
}
