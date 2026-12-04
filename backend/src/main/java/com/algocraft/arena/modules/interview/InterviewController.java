package com.algocraft.arena.modules.interview;

import com.algocraft.arena.common.response.ListResponse;
import com.algocraft.arena.modules.interview.InterviewTypes.InterviewEvaluateRequest;
import com.algocraft.arena.modules.interview.InterviewTypes.InterviewSessionResponse;
import com.algocraft.arena.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/interviews")
public class InterviewController {

    private final InterviewService interviewService;

    public InterviewController(InterviewService interviewService) {
        this.interviewService = interviewService;
    }

    @PostMapping
    public InterviewSessionResponse evaluate(
            @AuthenticationPrincipal Jwt jwt, @Valid @RequestBody InterviewEvaluateRequest request) {
        return interviewService.evaluate(CurrentUser.from(jwt).id(), request);
    }

    @GetMapping
    public ListResponse<InterviewSessionResponse> history(@AuthenticationPrincipal Jwt jwt) {
        return ListResponse.of(interviewService.myHistory(CurrentUser.from(jwt).id()));
    }
}
