package com.algocraft.arena.integrations.ai;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Evaluates DSA solutions using Gemini AI and produces a follow-up interview question. */
@Service
public class GeminiInterviewerClient {

    private static final Logger log = LoggerFactory.getLogger(GeminiInterviewerClient.class);

    private final GeminiProperties properties;
    private final JsonMapper jsonMapper;
    private final HttpClient httpClient;

    public GeminiInterviewerClient(GeminiProperties properties, JsonMapper jsonMapper) {
        this.properties = properties;
        this.jsonMapper = jsonMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(8))
                .build();
    }

    public InterviewEvaluation evaluate(
            String problemTitle, String language, String code, String userExplanation, String verdict) {
        if (!properties.isEnabled()) {
            return fallbackEvaluation(language, code, verdict);
        }

        String model = (properties.model() == null || properties.model().isBlank())
                ? "gemini-3-flash-preview"
                : properties.model();

        String prompt =
                """
                You are a senior FAANG software engineer interviewing a developer on AlgoCraft Arena.
                Problem: %s
                Language: %s
                Judge Verdict: %s
                Candidate Explanation: %s
                Code:
                ```%s
                %s
                ```
                Return STRICT JSON with keys:
                - score: integer 1..100
                - timeComplexity: short Big-O string like "O(n)"
                - spaceComplexity: short Big-O string like "O(n)"
                - feedback: concise 2-3 sentence constructive review in clear Hinglish/English
                - followUpQuestion: 1 realistic FAANG follow-up interview question
                """
                        .formatted(
                                problemTitle,
                                language,
                                verdict,
                                userExplanation == null ? "(not provided)" : userExplanation,
                                language,
                                code);

        try {
            Map<String, Object> body = Map.of(
                    "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", prompt)))),
                    "generationConfig", Map.of("responseMimeType", "application/json", "temperature", 0.4));

            String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                    + model
                    + ":generateContent?key="
                    + properties.apiKey();

            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(Duration.ofSeconds(12))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(jsonMapper.writeValueAsString(body)))
                    .build();

            HttpResponse<String> resp = httpClient.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() != 200) {
                log.warn("Gemini interviewer returned status {}", resp.statusCode());
                return fallbackEvaluation(language, code, verdict);
            }

            JsonNode root = jsonMapper.readTree(resp.body());
            String text = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asString("");
            if (text.isBlank()) {
                return fallbackEvaluation(language, code, verdict);
            }
            JsonNode parsed = jsonMapper.readTree(text);
            return new InterviewEvaluation(
                    Math.max(10, Math.min(100, parsed.path("score").asInt(75))),
                    parsed.path("timeComplexity").asString("O(n)"),
                    parsed.path("spaceComplexity").asString("O(n)"),
                    parsed.path("feedback").asString("Clean approach. Watch edge cases and space usage."),
                    parsed.path("followUpQuestion").asString("How would you optimize space if input does not fit in memory?"),
                    true);
        } catch (Exception ex) {
            log.warn("Gemini interviewer fallback triggered: {}", ex.getMessage());
            return fallbackEvaluation(language, code, verdict);
        }
    }

    private static InterviewEvaluation fallbackEvaluation(String language, String code, String verdict) {
        boolean accepted = "ACCEPTED".equalsIgnoreCase(verdict);
        int baseScore = accepted ? 86 : 52;
        boolean usesMap = code.contains("Map") || code.contains("dict") || code.contains("HashMap");
        String time = usesMap ? "O(n)" : "O(n log n) / O(n^2)";
        String space = usesMap ? "O(n)" : "O(1)";
        String feedback = accepted
                ? "All test cases passed cleanly in " + language + "! Structure readable hai — ab edge cases aur Big-O explain karne ke liye ready raho."
                : "Solution ne sabhi test cases pass nahi kiye (" + verdict + "). Boundary inputs (empty array, negatives, duplicates) verify karo.";
        String followUp = usesMap
                ? "Agar memory strict O(1) rakhni ho toh bina extra HashMap ke approach kaise change karoge?"
                : "Is solution ki worst-case time complexity ko O(n) tak kaise optimize kar sakte hain?";
        return new InterviewEvaluation(baseScore, time, space, feedback, followUp, false);
    }

    public record InterviewEvaluation(
            int score,
            String timeComplexity,
            String spaceComplexity,
            String feedback,
            String followUpQuestion,
            boolean aiPowered) {}
}
