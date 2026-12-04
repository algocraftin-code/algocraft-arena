package com.algocraft.arena.bootstrap;

import java.time.Clock;
import java.time.ZoneId;
import org.springframework.context.annotation.Bean;

public class ClockConfig {

    @Bean
    Clock appClock(AppProperties properties) {
        String tz = properties.timezone() == null || properties.timezone().isBlank()
                ? "Asia/Kolkata"
                : properties.timezone();
        return Clock.system(ZoneId.of(tz));
    }
}
