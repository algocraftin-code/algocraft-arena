package com.algocraft.arena.bootstrap;

import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@EnableJpaRepositories(basePackages = "com.algocraft.arena.modules")
@EnableTransactionManagement
public class DatabaseConfig {}
