package com.algocraft.arena.modules.problem;

import com.algocraft.arena.common.response.ListResponse;
import com.algocraft.arena.modules.problem.ProblemTypes.ProblemDetail;
import com.algocraft.arena.modules.problem.ProblemTypes.ProblemSummary;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/problems")
public class ProblemController {

    private final ProblemService problemService;

    public ProblemController(ProblemService problemService) {
        this.problemService = problemService;
    }

    @GetMapping
    public ListResponse<ProblemSummary> list(
            @RequestParam(required = false) String difficulty,
            @RequestParam(required = false) String sheet) {
        return ListResponse.of(problemService.listProblems(difficulty, sheet));
    }

    @GetMapping("/daily")
    public ProblemSummary daily() {
        return problemService.getDailyChallenge();
    }

    @GetMapping("/{slug}")
    public ProblemDetail getOne(@PathVariable String slug) {
        return problemService.getBySlug(slug);
    }
}
