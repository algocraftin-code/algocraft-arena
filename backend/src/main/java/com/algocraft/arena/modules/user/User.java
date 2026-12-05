package com.algocraft.arena.modules.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 40)
    private String username;

    @Column(nullable = false, unique = true, length = 120)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 200)
    private String passwordHash;

    @Column(nullable = false, length = 20)
    private String role = "USER";

    @Column(name = "elo_rating", nullable = false)
    private int eloRating = 1200;

    @Column(nullable = false)
    private int xp = 0;

    @Column(name = "solved_count", nullable = false)
    private int solvedCount = 0;

    @Column(nullable = false)
    private int wins = 0;

    @Column(name = "current_streak", nullable = false)
    private int currentStreak = 0;

    @Column(name = "best_streak", nullable = false)
    private int bestStreak = 0;

    @Column(name = "last_solved_date")
    private LocalDate lastSolvedDate;

    @Column(nullable = false, length = 20)
    private String plan = "FREE";

    @Column(name = "pro_until")
    private Instant proUntil;

    @Column(name = "ai_credits_used_today", nullable = false)
    private int aiCreditsUsedToday = 0;

    @Column(name = "ai_credits_date")
    private LocalDate aiCreditsDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public int getEloRating() { return eloRating; }
    public void setEloRating(int eloRating) { this.eloRating = eloRating; }
    public int getXp() { return xp; }
    public void setXp(int xp) { this.xp = xp; }
    public int getSolvedCount() { return solvedCount; }
    public void setSolvedCount(int solvedCount) { this.solvedCount = solvedCount; }
    public int getWins() { return wins; }
    public void setWins(int wins) { this.wins = wins; }
    public int getCurrentStreak() { return currentStreak; }
    public void setCurrentStreak(int currentStreak) { this.currentStreak = currentStreak; }
    public int getBestStreak() { return bestStreak; }
    public void setBestStreak(int bestStreak) { this.bestStreak = bestStreak; }
    public LocalDate getLastSolvedDate() { return lastSolvedDate; }
    public void setLastSolvedDate(LocalDate lastSolvedDate) { this.lastSolvedDate = lastSolvedDate; }
    public String getPlan() { return plan; }
    public void setPlan(String plan) { this.plan = plan; }
    public Instant getProUntil() { return proUntil; }
    public void setProUntil(Instant proUntil) { this.proUntil = proUntil; }
    public int getAiCreditsUsedToday() { return aiCreditsUsedToday; }
    public void setAiCreditsUsedToday(int aiCreditsUsedToday) { this.aiCreditsUsedToday = aiCreditsUsedToday; }
    public LocalDate getAiCreditsDate() { return aiCreditsDate; }
    public void setAiCreditsDate(LocalDate aiCreditsDate) { this.aiCreditsDate = aiCreditsDate; }
    public boolean isProActive() { return "PRO".equalsIgnoreCase(plan); }
    public Instant getCreatedAt() { return createdAt; }
}
