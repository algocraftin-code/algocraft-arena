package com.algocraft.arena.modules.problem;

import com.algocraft.arena.common.error.NotFoundException;
import com.algocraft.arena.modules.problem.ProblemTypes.ProblemDetail;
import com.algocraft.arena.modules.problem.ProblemTypes.ProblemSummary;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProblemService {

    private final ProblemRepository problems;
    private final TestCaseRepository testCases;
    private final Clock clock;

    public ProblemService(ProblemRepository problems, TestCaseRepository testCases, Clock clock) {
        this.problems = problems;
        this.testCases = testCases;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public ProblemSummary getDailyChallenge() {
        List<Problem> all = problems.findAllByOrderByIdAsc();
        if (all.isEmpty()) {
            throw new NotFoundException("No DSA problems seeded yet");
        }
        int idx = Math.floorMod((int) LocalDate.now(clock).toEpochDay(), all.size());
        return ProblemSummary.from(all.get(idx));
    }

    @Transactional(readOnly = true)
    public List<ProblemSummary> listProblems(String difficulty, String sheet) {
        boolean hasDiff = difficulty != null && !difficulty.isBlank();
        boolean hasSheet = sheet != null && !sheet.isBlank();
        List<Problem> list;
        if (hasDiff && hasSheet) {
            list = problems.findByDifficultyIgnoreCaseAndSheetIgnoreCaseOrderByIdAsc(
                    difficulty.strip(), sheet.strip());
        } else if (hasDiff) {
            list = problems.findByDifficultyIgnoreCaseOrderByIdAsc(difficulty.strip());
        } else if (hasSheet) {
            list = problems.findBySheetIgnoreCaseOrderByIdAsc(sheet.strip());
        } else {
            list = problems.findAllByOrderByIdAsc();
        }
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
