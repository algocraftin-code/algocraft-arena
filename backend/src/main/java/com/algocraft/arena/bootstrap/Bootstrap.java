package com.algocraft.arena.bootstrap;

import com.algocraft.arena.integrations.ai.GeminiProperties;
import com.algocraft.arena.integrations.payments.RazorpayProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;

/** Single entry point for startup configuration, mirroring book-my-show bootstrap pattern. */
@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties({AppProperties.class, GeminiProperties.class, RazorpayProperties.class})
@Import({
    ClockConfig.class,
    CorsConfig.class,
    DatabaseConfig.class,
    JwtConfig.class,
    SecurityConfig.class,
    OpenApiConfig.class
})
public class Bootstrap {}
