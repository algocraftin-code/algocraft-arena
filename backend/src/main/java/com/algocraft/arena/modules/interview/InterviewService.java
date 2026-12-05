package com.algocraft.arena.modules.interview;

import com.algocraft.arena.common.error.ForbiddenException;
import com.algocraft.arena.common.error.NotFoundException;
import com.algocraft.arena.integrations.ai.GeminiInterviewerClient;
import com.algocraft.arena.integrations.ai.GeminiInterviewerClient.InterviewEvaluation;
import com.algocraft.arena.modules.interview.InterviewTypes.InterviewEvaluateRequest;
import com.algocraft.arena.modules.interview.InterviewTypes.InterviewSessionResponse;
import com.algocraft.arena.modules.problem.Problem;
import com.algocraft.arena.modules.problem.ProblemService;
import com.algocraft.arena.modules.submission.SubmissionService;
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
public class InterviewService {

    private static final int FREE_DAILY_AI_LIMIT = 3;

    private final InterviewRepository interviews;
    private final ProblemService problemService;
    private final SubmissionService submissionService;
    private final GeminiInterviewerClient aiClient;
    private final UserRepository users;
    private final Clock clock;

    public InterviewService(
            InterviewRepository interviews,
            ProblemService problemService,
            SubmissionService submissionService,
            GeminiInterviewerClient aiClient,
            UserRepository users,
            Clock clock) {
        this.interviews = interviews;
        this.problemService = problemService;
        this.submissionService = submissionService;
        this.aiClient = aiClient;
        this.users = users;
        this.clock = clock;
    }

    @Transactional
    public InterviewSessionResponse evaluate(long userId, InterviewEvaluateRequest req) {
        User user = users.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        LocalDate today = LocalDate.now(clock);
        if (user.getAiCreditsDate() == null || !user.getAiCreditsDate().equals(today)) {
            user.setAiCreditsDate(today);
            user.setAiCreditsUsedToday(0);
        }
        if (!user.isProActive() && user.getAiCreditsUsedToday() >= FREE_DAILY_AI_LIMIT) {
            throw new ForbiddenException(
                    "Free daily limit (3 AI Reviews/day) reached — Upgrade to AlgoCraft PRO for unlimited FAANG reviews!");
        }
        user.setAiCreditsUsedToday(user.getAiCreditsUsedToday() + 1);
        users.save(user);

        Problem problem = problemService.requireById(req.problemId());
        SubmissionResponse judgeResult = submissionService.dryRunSamples(
                new SubmitCodeRequest(problem.getId(), req.language(), req.sourceCode()));

        InterviewEvaluation eval = aiClient.evaluate(
                problem.getTitle(), req.language(), req.sourceCode(), req.explanation(), judgeResult.verdict());

        InterviewSession session = new InterviewSession();
        session.setUserId(userId);
        session.setProblemId(problem.getId());
        session.setLanguage(req.language().strip().toLowerCase());
        session.setVerdict(judgeResult.verdict());
        session.setScore(eval.score());
        session.setTimeComplexity(eval.timeComplexity());
        session.setSpaceComplexity(eval.spaceComplexity());
        session.setFeedback(eval.feedback());
        session.setFollowUpQuestion(eval.followUpQuestion());
        session.setAiPowered(eval.aiPowered());

        return InterviewSessionResponse.from(interviews.save(session));
    }

    @Transactional(readOnly = true)
    public List<InterviewSessionResponse> myHistory(long userId) {
        return interviews.findTop10ByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(InterviewSessionResponse::from)
                .toList();
    }
}
