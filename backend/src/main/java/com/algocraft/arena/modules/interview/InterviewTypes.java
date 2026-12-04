package com.algocraft.arena.modules.interview;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public final class InterviewTypes {

    private InterviewTypes() {}

    public record InterviewEvaluateRequest(
            @NotNull Long problemId,
            @NotBlank @Size(max = 20) String language,
            @NotBlank @Size(max = 50000) String sourceCode,
            @Size(max = 4000) String explanation) {}

    public record InterviewSessionResponse(
            Long id,
            Long problemId,
            String language,
            String verdict,
            int score,
            String timeComplexity,
            String spaceComplexity,
            String feedback,
            String followUpQuestion,
            boolean aiPowered,
            Instant createdAt) {

        public static InterviewSessionResponse from(InterviewSession s) {
            return new InterviewSessionResponse(
                    s.getId(),
                    s.getProblemId(),
                    s.getLanguage(),
                    s.getVerdict(),
                    s.getScore(),
                    s.getTimeComplexity(),
                    s.getSpaceComplexity(),
                    s.getFeedback(),
                    s.getFollowUpQuestion(),
                    s.isAiPowered(),
                    s.getCreatedAt());
        }
    }
}
