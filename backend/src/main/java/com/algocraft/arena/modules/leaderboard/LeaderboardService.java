package com.algocraft.arena.modules.leaderboard;

import com.algocraft.arena.modules.leaderboard.LeaderboardTypes.LeaderboardEntry;
import com.algocraft.arena.modules.user.User;
import com.algocraft.arena.modules.user.UserRepository;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LeaderboardService {

    private final UserRepository users;

    public LeaderboardService(UserRepository users) {
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<LeaderboardEntry> topPlayers() {
        List<User> top = users.findTop20ByOrderByEloRatingDescXpDesc();
        List<LeaderboardEntry> out = new ArrayList<>(top.size());
        for (int i = 0; i < top.size(); i++) {
            out.add(LeaderboardEntry.from(i + 1, top.get(i)));
        }
        return out;
    }
}
