package com.algocraft.arena.modules.problem;

import java.util.List;

public final class ProblemTypes {

    private ProblemTypes() {}

    public record SampleCase(Long id, String inputData, String expectedOutput) {
        public static SampleCase from(TestCase tc) {
            return new SampleCase(tc.getId(), tc.getInputData(), tc.getExpectedOutput());
        }
    }

    public record ProblemSummary(
            Long id, String slug, String title, String difficulty, String category, String sheet, boolean pro) {
        public static ProblemSummary from(Problem p) {
            return new ProblemSummary(
                    p.getId(), p.getSlug(), p.getTitle(), p.getDifficulty(), p.getCategory(), p.getSheet(), p.isPro());
        }
    }

    public record ProblemDetail(
            Long id,
            String slug,
            String title,
            String difficulty,
            String category,
            String sheet,
            boolean pro,
            String description,
            String constraintsText,
            String starterJava,
            String starterJs,
            String starterPython,
            List<SampleCase> samples) {

        public static ProblemDetail from(Problem p, List<TestCase> samples) {
            return new ProblemDetail(
                    p.getId(),
                    p.getSlug(),
                    p.getTitle(),
                    p.getDifficulty(),
                    p.getCategory(),
                    p.getSheet(),
                    p.isPro(),
                    p.getDescription(),
                    p.getConstraintsText(),
                    p.getStarterJava(),
                    p.getStarterJs(),
                    p.getStarterPython(),
                    samples.stream().map(SampleCase::from).toList());
        }
    }
}
