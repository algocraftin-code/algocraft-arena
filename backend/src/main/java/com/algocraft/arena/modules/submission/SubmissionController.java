package com.algocraft.arena.modules.submission;

import com.algocraft.arena.common.response.ListResponse;
import com.algocraft.arena.modules.submission.SubmissionTypes.SubmissionResponse;
import com.algocraft.arena.modules.submission.SubmissionTypes.SubmitCodeRequest;
import com.algocraft.arena.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/submissions")
public class SubmissionController {

    private final SubmissionService submissionService;

    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    @PostMapping("/run")
    public SubmissionResponse runSamples(@Valid @RequestBody SubmitCodeRequest request) {
        return submissionService.dryRunSamples(request);
    }

    @PostMapping
    public SubmissionResponse submit(
            @AuthenticationPrincipal Jwt jwt, @Valid @RequestBody SubmitCodeRequest request) {
        return submissionService.submit(CurrentUser.from(jwt).id(), request);
    }

    @GetMapping("/problem/{problemId}")
    public ListResponse<SubmissionResponse> history(
            @AuthenticationPrincipal Jwt jwt, @PathVariable long problemId) {
        return ListResponse.of(submissionService.listForProblem(CurrentUser.from(jwt).id(), problemId));
    }
}
