package com.ludex.backend.game;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GameRatingRepository extends JpaRepository<GameRating, UUID> {

    List<GameRating> findByGameId(UUID gameId);

    Optional<GameRating> findByGameIdAndSource(UUID gameId, String source);
}
