package com.ludex.backend.favorite;

import com.ludex.backend.game.Game;
import com.ludex.backend.game.GameRepository;
import com.ludex.backend.game.GameService;
import com.ludex.backend.game.dto.GameSummaryDto;
import com.ludex.backend.pricing.Wishlist;
import com.ludex.backend.pricing.WishlistId;
import com.ludex.backend.pricing.WishlistRepository;
import com.ludex.backend.user.AppUserRepository;
import jakarta.persistence.EntityNotFoundException;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Favourites are persisted in the pre-existing {@code wishlist} table
 * ({@link Wishlist}, keyed by user + game), which had an entity and a
 * repository but no endpoint until now.
 *
 * <p>Both mutations return the user's whole favourites list rather than the
 * single affected row: the list is per-user and small, and it lets the client
 * replace its cached copy outright instead of firing a follow-up fetch.
 */
@Service
@Transactional(readOnly = true)
public class FavoriteService {

    private final WishlistRepository wishlistRepository;
    private final GameRepository gameRepository;
    private final AppUserRepository appUserRepository;
    private final GameService gameService;

    public FavoriteService(
            WishlistRepository wishlistRepository,
            GameRepository gameRepository,
            AppUserRepository appUserRepository,
            GameService gameService) {
        this.wishlistRepository = wishlistRepository;
        this.gameRepository = gameRepository;
        this.appUserRepository = appUserRepository;
        this.gameService = gameService;
    }

    /** The user's favourites, most recently favourited first. */
    public List<GameSummaryDto> list(UUID userId) {
        List<UUID> gameIds = wishlistRepository.findByIdUserIdOrderByCreatedAtDesc(userId).stream()
                .map(wishlist -> wishlist.getId().getGameId())
                .toList();

        if (gameIds.isEmpty()) {
            return List.of();
        }

        // One fetch with genres/platforms joined, then reordered to match the
        // wishlist. A game that was soft-deleted since it was favourited simply
        // drops out here (Game is @SQLRestriction'ed), so a stale row can't 500.
        Map<UUID, Game> byId = gameRepository.findByIdIn(gameIds).stream()
                .collect(Collectors.toMap(Game::getId, Function.identity()));
        List<Game> ordered = gameIds.stream().map(byId::get).filter(Objects::nonNull).toList();

        return gameService.toSummaries(ordered);
    }

    /** Idempotent: favouriting an already-favourited game is a no-op, not a conflict. */
    @Transactional
    public List<GameSummaryDto> add(UUID userId, String slug) {
        Game game = requireGame(slug);
        WishlistId id = new WishlistId(userId, game.getId());

        if (!wishlistRepository.existsById(id)) {
            wishlistRepository.save(new Wishlist(appUserRepository.getReferenceById(userId), game));
        }

        return list(userId);
    }

    /** Idempotent as well: unfavouriting something that isn't favourited succeeds. */
    @Transactional
    public List<GameSummaryDto> remove(UUID userId, String slug) {
        Game game = requireGame(slug);
        wishlistRepository.findById(new WishlistId(userId, game.getId()))
                .ifPresent(wishlistRepository::delete);

        return list(userId);
    }

    private Game requireGame(String slug) {
        return gameRepository.findBySlug(slug)
                .orElseThrow(() -> new EntityNotFoundException("Game not found: " + slug));
    }
}
