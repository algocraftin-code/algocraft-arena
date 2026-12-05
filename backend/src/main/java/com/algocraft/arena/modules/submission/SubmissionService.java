package com.algocraft.arena.modules.submission;

import com.algocraft.arena.common.error.NotFoundException;
import com.algocraft.arena.integrations.runner.CodeRunnerService;
import com.algocraft.arena.integrations.runner.CodeRunnerService.ExecutionResult;
import com.algocraft.arena.modules.problem.Problem;
import com.algocraft.arena.modules.problem.ProblemService;
import com.algocraft.arena.modules.problem.TestCase;
import com.algocraft.arena.modules.submission.SubmissionTypes.SubmissionResponse;
import com.algocraft.arena.modules.submission.SubmissionTypes.SubmitCodeRequest;
import com.algocraft.arena.modules.user.User;
import com.algocraft.arena.modules.user.UserRepository;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SubmissionService {

    private final SubmissionRepository submissions;
    private final ProblemService problemService;
    private final CodeRunnerService runner;
    private final UserRepository users;
    private final Clock clock;

    public SubmissionService(
            SubmissionRepository submissions,
            ProblemService problemService,
            CodeRunnerService runner,
            UserRepository users,
            Clock clock) {
        this.submissions = submissions;
        this.problemService = problemService;
        this.runner = runner;
        this.users = users;
        this.clock = clock;
    }

    @Transactional
    public SubmissionResponse submit(long userId, SubmitCodeRequest req) {
        Problem problem = problemService.requireById(req.problemId());
        List<TestCase> allTests = problemService.getAllTestCases(problem.getId());
        JudgeSummary summary = evaluateAgainstTests(req.language(), req.sourceCode(), allTests);

        boolean alreadySolved =
                submissions.existsByUserIdAndProblemIdAndVerdict(userId, problem.getId(), "ACCEPTED");

        Submission sub = new Submission();
        sub.setUserId(userId);
        sub.setProblemId(problem.getId());
        sub.setLanguage(req.language().strip().toLowerCase());
        sub.setSourceCode(req.sourceCode());
        sub.setVerdict(summary.verdict());
        sub.setPassedTests(summary.passed());
        sub.setTotalTests(allTests.size());
        sub.setRuntimeMs(summary.totalRuntimeMs());
        sub.setOutputLog(summary.log());
        Submission saved = submissions.save(sub);

        if ("ACCEPTED".equals(summary.verdict())) {
            User user = users.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
            updateDailyStreak(user, LocalDate.now(clock));

            if (!alreadySolved) {
                int bonusXp = switch (problem.getDifficulty()) {
                    case "HARD" -> 150;
                    case "MEDIUM" -> 100;
                    default -> 50;
                };
                if (problem.getId().equals(problemService.getDailyChallenge().id())) {
                    bonusXp += 25;
                }
                user.setXp(user.getXp() + bonusXp);
                user.setSolvedCount(user.getSolvedCount() + 1);
            }
            users.save(user);
        }

        return SubmissionResponse.from(saved);
    }

    private void updateDailyStreak(User user, LocalDate today) {
        LocalDate last = user.getLastSolvedDate();
        if (last != null && last.equals(today)) {
            return;
        }
        int nextStreak = (last != null && last.equals(today.minusDays(1)))
                ? user.getCurrentStreak() + 1
                : 1;
        user.setCurrentStreak(nextStreak);
        if (nextStreak > user.getBestStreak()) {
            user.setBestStreak(nextStreak);
        }
        user.setLastSolvedDate(today);
    }

    @Transactional(readOnly = true)
    public SubmissionResponse dryRunSamples(SubmitCodeRequest req) {
        Problem problem = problemService.requireById(req.problemId());
        List<TestCase> samples = problemService.getAllTestCases(problem.getId()).stream()
                .filter(TestCase::isSample)
                .toList();
        JudgeSummary summary = evaluateAgainstTests(req.language(), req.sourceCode(), samples);
        return new SubmissionResponse(
                0L,
                problem.getId(),
                req.language().strip().toLowerCase(),
                summary.verdict(),
                summary.passed(),
                samples.size(),
                summary.totalRuntimeMs(),
                summary.log(),
                null);
    }

    @Transactional(readOnly = true)
    public List<SubmissionResponse> listForProblem(long userId, long problemId) {
        return submissions.findTop20ByUserIdAndProblemIdOrderByCreatedAtDesc(userId, problemId).stream()
                .map(SubmissionResponse::from)
                .toList();
    }

    private JudgeSummary evaluateAgainstTests(String language, String sourceCode, List<TestCase> tests) {
        int passed = 0;
        long totalMs = 0L;
        StringBuilder logBuilder = new StringBuilder();
        String finalVerdict = "ACCEPTED";

        for (int i = 0; i < tests.size(); i++) {
            TestCase tc = tests.get(i);
            ExecutionResult res = runner.execute(language, sourceCode, tc.getInputData());
            totalMs += res.runtimeMs();

            if (!"OK".equals(res.status())) {
                finalVerdict = res.status();
                logBuilder
                        .append("Test #")
                        .append(i + 1)
                        .append(" -> ")
                        .append(res.status())
                        .append(": ")
                        .append(truncate(res.stderr(), 500));
                break;
            }

            String actual = normalizeOutput(res.stdout());
            String expected = normalizeOutput(tc.getExpectedOutput());
            if (actual.equals(expected)) {
                passed++;
            } else {
                finalVerdict = "WRONG_ANSWER";
                logBuilder
                        .append("Test #")
                        .append(i + 1)
                        .append(" failed. Expected [")
                        .append(expected)
                        .append("] but got [")
                        .append(actual)
                        .append("]");
                break;
            }
        }

        if ("ACCEPTED".equals(finalVerdict)) {
            logBuilder.append("All ").append(passed).append(" test cases passed!");
        }
        return new JudgeSummary(finalVerdict, passed, Math.max(1L, totalMs), logBuilder.toString());
    }

    private static String normalizeOutput(String raw) {
        return raw == null ? "" : raw.strip().replaceAll("\\r\\n", "\n");
    }

    private static String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max) + "...";
    }

    private record JudgeSummary(String verdict, int passed, long totalRuntimeMs, String log) {}
}
