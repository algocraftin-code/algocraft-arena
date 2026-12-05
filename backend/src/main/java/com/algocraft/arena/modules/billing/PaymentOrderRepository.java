package com.algocraft.arena.modules.billing;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentOrderRepository extends JpaRepository<PaymentOrder, Long> {
    Optional<PaymentOrder> findByOrderRef(String orderRef);
    List<PaymentOrder> findTop10ByUserIdOrderByCreatedAtDesc(Long userId);
}
