package com.algocraft.arena.modules.interview;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InterviewRepository extends JpaRepository<InterviewSession, Long> {
    List<InterviewSession> findTop10ByUserIdOrderByCreatedAtDesc(Long userId);
}
