package com.algocraft.arena.bootstrap;

import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** App settings from the {@code app.*} keys in application.yml. */
@ConfigurationProperties("app")
public record AppProperties(String timezone, Cors cors, Jwt jwt, List<String> adminEmails) {

    public AppProperties {
        cors = cors == null ? new Cors(List.of("http://localhost:3000")) : cors;
        adminEmails = adminEmails == null
                ? List.of()
                : adminEmails.stream()
                        .map(String::strip)
                        .filter(email -> !email.isEmpty())
                        .map(String::toLowerCase)
                        .toList();
    }

    public record Cors(List<String> allowedOrigins) {}

    public record Jwt(String secret, Duration ttl, String issuer) {}
}
