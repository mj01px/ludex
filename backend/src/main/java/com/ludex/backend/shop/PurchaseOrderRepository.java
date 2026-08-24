package com.ludex.backend.shop;

import java.util.List;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, UUID> {

    @EntityGraph(attributePaths = {"items"})
    List<PurchaseOrder> findByUserIdOrderByPlacedAtDesc(UUID userId);
}
