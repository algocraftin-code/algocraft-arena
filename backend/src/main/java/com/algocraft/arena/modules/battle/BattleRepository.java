package com.algocraft.arena.modules.battle;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BattleRepository extends JpaRepository<BattleRoom, Long> {
    Optional<BattleRoom> findByRoomCodeIgnoreCase(String roomCode);
    List<BattleRoom> findTop10ByStatusOrderByCreatedAtDesc(String status);
}
