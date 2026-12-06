export const SITE_CONFIG = {
  brand: {
    name: "AlgoCraft",
    suffix: "Arena",
    wordmarkId: "algocraft-arena-logo",
    tagline: "Bringing the coding arena to your browser.",
    heroHighlight: "browser.",
    kicker: "JAVA 21 · PYTHON 3 · JAVASCRIPT · SSE 1V1 · GEMINI AI",
    description:
      "Compile real multi-language DSA solutions across Blind 75 and Striver sheets, duel friends or @algo_bot over live SSE streams, and inspect instant Gemini AI complexity feedback.",
  },
  navigation: [
    { label: "PROBLEMS", href: "/#problems-arena" },
    { label: "1V1 BATTLE", href: "/battle" },
    { label: "TELEMETRY LAB", href: "/#telemetry-lab" },
    { label: "LEADERBOARD", href: "/leaderboard" },
    { label: "PRO TIER", href: "/pricing" },
  ],
  heroMetrics: [
    { value: "20", unit: "DSA", label: "Curated Blind 75 & Striver" },
    { value: "3", unit: "langs", label: "Java, Python & JS runner" },
    { value: "±1", unit: "ms", label: "Real-time SSE duel sync" },
    { value: "24/7", unit: "AI", label: "Gemini complexity interviewer" },
  ],
  capabilities: [
    {
      code: "M-01",
      title: "Curated DSA Sheets",
      description:
        "Twenty hand-verified problems across Core 10, Blind 75, and Striver Top with sixty multi-language test cases.",
      precision: 4,
      href: "/#problems-arena",
    },
    {
      code: "M-02",
      title: "1v1 SSE Battle Arena",
      description:
        "Generate a shareable room code or summon @algo_bot immediately for synchronized ELO-rated sprints.",
      precision: 4,
      href: "/battle",
    },
    {
      code: "M-03",
      title: "Gemini AI Interviewer",
      description:
        "Submit any solution with your walkthrough note for automated Big-O analysis and FAANG follow-up probes.",
      precision: 3,
      href: "/#telemetry-lab",
    },
    {
      code: "M-04",
      title: "Neon Cloud & Razorpay PRO",
      description:
        "Persistent Neon PostgreSQL rankings, daily coding streaks, and optional ₹99/mo or Lifetime PRO unlocks.",
      precision: 4,
      href: "/pricing",
    },
  ],
  pointClasses: [
    {
      id: "ALGOCRAFT_CORE",
      label: "Core Fundamentals",
      color: "#22d3ee",
      share: "10 problems",
      focus: "Arrays, Stack, Binary Search, DP basics",
    },
    {
      id: "BLIND_75",
      label: "Blind 75 Nodes",
      color: "#34d399",
      share: "6 problems",
      focus: "Sliding Window, Graphs BFS/DFS, Intervals",
    },
    {
      id: "STRIVER_TOP",
      label: "Striver Hard Tier",
      color: "#f97316",
      share: "4 problems",
      focus: "Heaps, Trapping Rain Water, Edit Distance",
    },
    {
      id: "AI_REVIEW",
      label: "Gemini Complexity Scan",
      color: "#fbbf24",
      share: "3/day Free · Unlimited PRO",
      focus: "Time & Space complexity critique",
    },
  ],
  sectors: [
    { code: "S-01", name: "Arrays & Hashing" },
    { code: "S-02", name: "Sliding Window" },
    { code: "S-03", name: "Two Pointers" },
    { code: "S-04", name: "Binary Search" },
    { code: "S-05", name: "Dynamic Programming" },
    { code: "S-06", name: "Graphs (BFS/DFS)" },
    { code: "S-07", name: "Heaps & Sorting" },
    { code: "S-08", name: "Live 1v1 SSE Duels" },
  ],
  pipelineSteps: [
    { step: "01 · WRITE", title: "Starter templates loaded", detail: "Java 21, Python 3, or JavaScript ready per problem." },
    { step: "02 · COMPILE", title: "Sandbox test verification", detail: "Sample & hidden test cases executed server-side." },
    { step: "03 · INSPECT", title: "Gemini Big-O review", detail: "Complexity verdict & realistic follow-up questions." },
    { step: "04 · PERSIST", title: "Neon ELO & Streak sync", detail: "Ratings, XP, and daily streaks saved cleanly." },
  ],
  philosophy: {
    heading: "Precision is a habit, not an afterthought.",
    body: "AlgoCraft Arena removes clutter between problem statements, real compiler execution, and interview readiness. Every duel, streak, and complexity breakdown runs on Spring Boot 4, Next.js 16, and Neon PostgreSQL.",
    quote:
      '"Bringing the coding arena to your browser, with real execution, 1v1 duels, and AI review that meets every engineering bar."',
  },
};
