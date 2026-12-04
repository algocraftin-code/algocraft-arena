package com.algocraft.arena.modules.problem;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TestCaseRepository extends JpaRepository<TestCase, Long> {
    List<TestCase> findByProblemIdOrderByIdAsc(Long problemId);
    List<TestCase> findByProblemIdAndSampleTrueOrderByIdAsc(Long problemId);
}
