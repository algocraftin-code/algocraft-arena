package com.algocraft.arena.modules.leaderboard;

import com.algocraft.arena.common.response.ListResponse;
import com.algocraft.arena.modules.leaderboard.LeaderboardTypes.LeaderboardEntry;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/leaderboard")
public class LeaderboardController {

    private final LeaderboardService leaderboardService;

    public LeaderboardController(LeaderboardService leaderboardService) {
        this.leaderboardService = leaderboardService;
    }

    @GetMapping
    public ListResponse<LeaderboardEntry> getTopPlayers() {
        return ListResponse.of(leaderboardService.topPlayers());
    }
}
