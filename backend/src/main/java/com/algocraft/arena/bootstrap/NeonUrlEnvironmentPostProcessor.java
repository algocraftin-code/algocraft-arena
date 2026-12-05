package com.algocraft.arena.bootstrap;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.boot.SpringApplication;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

/**
 * Converts standard cloud/Neon {@code DATABASE_URL} (postgres:// or postgresql://) into
 * Spring Datasource properties automatically when {@code SPRING_DATASOURCE_URL} is absent.
 */
public class NeonUrlEnvironmentPostProcessor implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment env, SpringApplication application) {
        if (env.containsProperty("SPRING_DATASOURCE_URL")) {
            return;
        }
        String raw = env.getProperty("DATABASE_URL");
        if (raw == null || raw.isBlank()) {
            return;
        }
        String normalized = raw.strip();
        if (normalized.startsWith("jdbc:")) {
            env.getPropertySources()
                    .addFirst(new MapPropertySource("neonUrl", Map.of("spring.datasource.url", normalized)));
            return;
        }
        if (!normalized.startsWith("postgres://") && !normalized.startsWith("postgresql://")) {
            return;
        }
        URI uri = URI.create(normalized);
        int port = uri.getPort() > 0 ? uri.getPort() : 5432;
        String query = uri.getRawQuery() != null && !uri.getRawQuery().isBlank()
                ? "?" + uri.getRawQuery()
                : "";
        String jdbcUrl = "jdbc:postgresql://" + uri.getHost() + ":" + port + uri.getRawPath() + query;

        Map<String, Object> props = new HashMap<>();
        props.put("spring.datasource.url", jdbcUrl);
        if (uri.getRawUserInfo() != null && !uri.getRawUserInfo().isBlank()) {
            String[] parts = uri.getRawUserInfo().split(":", 2);
            props.put("spring.datasource.username", decode(parts[0]));
            if (parts.length > 1) {
                props.put("spring.datasource.password", decode(parts[1]));
            }
        }
        env.getPropertySources().addFirst(new MapPropertySource("neonUrl", props));
    }

    private static String decode(String v) {
        return URLDecoder.decode(v, StandardCharsets.UTF_8);
    }
}
