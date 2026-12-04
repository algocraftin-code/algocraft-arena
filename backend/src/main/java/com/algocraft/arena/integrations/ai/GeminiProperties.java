package com.algocraft.arena.integrations.ai;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Gemini AI settings from {@code app.gemini.*}. Blank api-key falls back to deterministic review. */
@ConfigurationProperties("app.gemini")
public record GeminiProperties(String apiKey, String model) {

    public boolean isEnabled() {
        return apiKey != null && !apiKey.isBlank();
    }
}
