package com.ludex.backend.game;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface GameRepository extends JpaRepository<Game, UUID> {

    @Override
    @EntityGraph(attributePaths = {"genres", "platforms"})
    Page<Game> findAll(Pageable pageable);

    @EntityGraph(attributePaths = {"genres", "platforms"})
    Page<Game> findByNameContainingIgnoreCase(String name, Pageable pageable);

    // List variants used by the catalog, which filters (by genre) and sorts
    // (including by computed lowest price) in memory before paging — the curated
    // catalog is small enough that this stays cheaper and simpler than an
    // aggregate SQL sort.
    @EntityGraph(attributePaths = {"genres", "platforms"})
    @Query("SELECT g FROM Game g")
    List<Game> findAllWithGraph();

    @EntityGraph(attributePaths = {"genres", "platforms"})
    List<Game> findByNameContainingIgnoreCase(String name);

    @EntityGraph(attributePaths = {"genres", "platforms"})
    Optional<Game> findBySlug(String slug);

    // Used by the favourites list, which knows its game ids up front and wants
    // them in one round trip instead of walking lazy wishlist -> game proxies.
    @EntityGraph(attributePaths = {"genres", "platforms"})
    List<Game> findByIdIn(List<UUID> ids);

    Optional<Game> findBySteamAppId(Long steamAppId);

    Optional<Game> findByItadId(UUID itadId);

    List<Game> findByItadIdIsNotNull();

    List<Game> findByItadIdIn(List<UUID> itadIds);

    @Query(
            value = """
                    SELECT g.* FROM game g
                    JOIN game_genres gg ON gg.game_id = g.id
                    WHERE gg.genre_id IN (SELECT genre_id FROM game_genres WHERE game_id = :gameId)
                      AND g.id <> :gameId
                      AND g.deleted_at IS NULL
                    GROUP BY g.id
                    ORDER BY COUNT(*) DESC, g.name ASC
                    LIMIT :limit
                    """,
            nativeQuery = true)
    List<Game> findSimilarByGenres(@Param("gameId") UUID gameId, @Param("limit") int limit);
}
