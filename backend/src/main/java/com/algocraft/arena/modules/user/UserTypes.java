package com.algocraft.arena.modules.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.Instant;

/** All request and response types for user/auth module. */
public final class UserTypes {

    private UserTypes() {}

    public record RegisterRequest(
            @NotBlank @Size(min = 3, max = 30) @Pattern(regexp = "^[a-zA-Z0-9_]+$") String username,
            @NotBlank @Email @Size(max = 120) String email,
            @NotBlank @Size(min = 6, max = 100) String password) {}

    public record LoginRequest(
            @NotBlank @Size(max = 120) String emailOrUsername,
            @NotBlank String password) {}

    public record UserProfile(
            Long id,
            String username,
            String email,
            String role,
            String plan,
            int eloRating,
            int xp,
            int solvedCount,
            int wins,
            int currentStreak,
            int bestStreak,
            int aiCreditsUsedToday) {

        public static UserProfile from(User user) {
            return new UserProfile(
                    user.getId(),
                    user.getUsername(),
                    user.getEmail(),
                    user.getRole(),
                    user.getPlan(),
                    user.getEloRating(),
                    user.getXp(),
                    user.getSolvedCount(),
                    user.getWins(),
                    user.getCurrentStreak(),
                    user.getBestStreak(),
                    user.getAiCreditsUsedToday());
        }
    }

    public record AuthResponse(String accessToken, Instant expiresAt, UserProfile user) {}
}
