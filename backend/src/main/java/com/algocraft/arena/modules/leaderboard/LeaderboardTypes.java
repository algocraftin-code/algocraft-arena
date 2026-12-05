package com.algocraft.arena.modules.leaderboard;

import com.algocraft.arena.modules.user.User;

public final class LeaderboardTypes {

    private LeaderboardTypes() {}

    public record LeaderboardEntry(
            int rank,
            Long userId,
            String username,
            String plan,
            int eloRating,
            int xp,
            int solvedCount,
            int wins,
            int currentStreak,
            int bestStreak) {

        public static LeaderboardEntry from(int rank, User u) {
            return new LeaderboardEntry(
                    rank,
                    u.getId(),
                    u.getUsername(),
                    u.getPlan(),
                    u.getEloRating(),
                    u.getXp(),
                    u.getSolvedCount(),
                    u.getWins(),
                    u.getCurrentStreak(),
                    u.getBestStreak());
        }
    }
}
