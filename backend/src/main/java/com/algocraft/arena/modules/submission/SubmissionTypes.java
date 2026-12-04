package com.algocraft.arena.modules.submission;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public final class SubmissionTypes {

    private SubmissionTypes() {}

    public record SubmitCodeRequest(
            @NotNull Long problemId,
            @NotBlank @Size(max = 20) String language,
            @NotBlank @Size(max = 50000) String sourceCode) {}

    public record SubmissionResponse(
            Long id,
            Long problemId,
            String language,
            String verdict,
            int passedTests,
            int totalTests,
            long runtimeMs,
            String outputLog,
            Instant createdAt) {

        public static SubmissionResponse from(Submission s) {
            return new SubmissionResponse(
                    s.getId(),
                    s.getProblemId(),
                    s.getLanguage(),
                    s.getVerdict(),
                    s.getPassedTests(),
                    s.getTotalTests(),
                    s.getRuntimeMs(),
                    s.getOutputLog(),
                    s.getCreatedAt());
        }
    }
}
