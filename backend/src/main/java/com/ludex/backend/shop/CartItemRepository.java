package com.ludex.backend.shop;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartItemRepository extends JpaRepository<CartItem, UUID> {

    @EntityGraph(attributePaths = {"game"})
    List<CartItem> findByUserIdOrderByCreatedAtDesc(UUID userId);

    Optional<CartItem> findByUserIdAndGameId(UUID userId, UUID gameId);

    void deleteByUserId(UUID userId);
}
