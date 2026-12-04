package com.algocraft.arena.modules.submission;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    List<Submission> findTop20ByUserIdAndProblemIdOrderByCreatedAtDesc(Long userId, Long problemId);
    boolean existsByUserIdAndProblemIdAndVerdict(Long userId, Long problemId, String verdict);
}
