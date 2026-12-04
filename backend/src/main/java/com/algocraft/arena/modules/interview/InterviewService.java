package com.algocraft.arena.modules.interview;

import com.algocraft.arena.integrations.ai.GeminiInterviewerClient;
import com.algocraft.arena.integrations.ai.GeminiInterviewerClient.InterviewEvaluation;
import com.algocraft.arena.modules.interview.InterviewTypes.InterviewEvaluateRequest;
import com.algocraft.arena.modules.interview.InterviewTypes.InterviewSessionResponse;
import com.algocraft.arena.modules.problem.Problem;
import com.algocraft.arena.modules.problem.ProblemService;
import com.algocraft.arena.modules.submission.SubmissionService;
import com.algocraft.arena.modules.submission.SubmissionTypes.SubmissionResponse;
import com.algocraft.arena.modules.submission.SubmissionTypes.SubmitCodeRequest;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class InterviewService {

    private final InterviewRepository interviews;
    private final ProblemService problemService;
    private final SubmissionService submissionService;
    private final GeminiInterviewerClient aiClient;

    public InterviewService(
            InterviewRepository interviews,
            ProblemService problemService,
            SubmissionService submissionService,
            GeminiInterviewerClient aiClient) {
        this.interviews = interviews;
        this.problemService = problemService;
        this.submissionService = submissionService;
        this.aiClient = aiClient;
    }

    @Transactional
    public InterviewSessionResponse evaluate(long userId, InterviewEvaluateRequest req) {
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
