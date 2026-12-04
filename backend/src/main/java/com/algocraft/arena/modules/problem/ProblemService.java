package com.algocraft.arena.modules.problem;

import com.algocraft.arena.common.error.NotFoundException;
import com.algocraft.arena.modules.problem.ProblemTypes.ProblemDetail;
import com.algocraft.arena.modules.problem.ProblemTypes.ProblemSummary;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProblemService {

    private final ProblemRepository problems;
    private final TestCaseRepository testCases;

    public ProblemService(ProblemRepository problems, TestCaseRepository testCases) {
        this.problems = problems;
        this.testCases = testCases;
    }

    @Transactional(readOnly = true)
    public List<ProblemSummary> listProblems(String difficulty) {
        List<Problem> list = (difficulty == null || difficulty.isBlank())
                ? problems.findAllByOrderByIdAsc()
                : problems.findByDifficultyIgnoreCaseOrderByIdAsc(difficulty.strip());
        return list.stream().map(ProblemSummary::from).toList();
    }

    @Transactional(readOnly = true)
    public ProblemDetail getBySlug(String slug) {
        Problem problem = problems.findBySlugIgnoreCase(slug)
                .orElseThrow(() -> new NotFoundException("Problem not found: " + slug));
        List<TestCase> samples = testCases.findByProblemIdAndSampleTrueOrderByIdAsc(problem.getId());
        return ProblemDetail.from(problem, samples);
    }

    @Transactional(readOnly = true)
    public Problem requireById(Long id) {
        return problems.findById(id)
                .orElseThrow(() -> new NotFoundException("Problem not found: " + id));
    }

    @Transactional(readOnly = true)
    public List<TestCase> getAllTestCases(Long problemId) {
        return testCases.findByProblemIdOrderByIdAsc(problemId);
    }
}
