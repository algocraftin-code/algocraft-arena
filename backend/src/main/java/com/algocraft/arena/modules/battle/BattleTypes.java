package com.algocraft.arena.modules.battle;

import com.algocraft.arena.modules.submission.SubmissionTypes.SubmissionResponse;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

public final class BattleTypes {

    private BattleTypes() {}

    public record CreateBattleRequest(Long problemId) {}

    public record BattleSubmitRequest(
            @NotBlank @Size(max = 20) String language,
            @NotBlank @Size(max = 50000) String sourceCode) {}

    public record BattlePlayerInfo(Long userId, String username, int eloRating) {}

    public record BattleRoomResponse(
            Long id,
            String roomCode,
            String status,
            boolean vsBot,
            Long problemId,
            String problemSlug,
            String problemTitle,
            BattlePlayerInfo host,
            BattlePlayerInfo guest,
            Long winnerUserId,
            String winnerUsername,
            Instant startedAt,
            Instant endedAt) {}

    public record BattleSubmitResponse(
            SubmissionResponse submission,
            BattleRoomResponse room,
            boolean wonBattle) {}
}
