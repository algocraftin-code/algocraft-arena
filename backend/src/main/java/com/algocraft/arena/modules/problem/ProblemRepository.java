package com.algocraft.arena.modules.problem;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProblemRepository extends JpaRepository<Problem, Long> {
    Optional<Problem> findBySlugIgnoreCase(String slug);
    List<Problem> findAllByOrderByIdAsc();
    List<Problem> findByDifficultyIgnoreCaseOrderByIdAsc(String difficulty);
    List<Problem> findBySheetIgnoreCaseOrderByIdAsc(String sheet);
    List<Problem> findByDifficultyIgnoreCaseAndSheetIgnoreCaseOrderByIdAsc(String difficulty, String sheet);
}
