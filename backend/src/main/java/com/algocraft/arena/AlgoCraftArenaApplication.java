package com.algocraft.arena;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/** Starts AlgoCraft Arena. All startup setup is loaded by {@link com.algocraft.arena.bootstrap.Bootstrap}. */
@SpringBootApplication
public class AlgoCraftArenaApplication {

    public static void main(String[] args) {
        SpringApplication.run(AlgoCraftArenaApplication.class, args);
    }
}
