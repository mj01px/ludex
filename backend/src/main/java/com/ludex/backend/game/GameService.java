package com.ludex.backend.game;

import com.ludex.backend.game.dto.GameDetailDto;
import com.ludex.backend.game.dto.GameRecommendationDto;
import com.ludex.backend.game.dto.GameSummaryDto;
import com.ludex.backend.game.dto.PlayerStatsDto;
import com.ludex.backend.game.dto.PriceDto;
import com.ludex.backend.game.dto.RatingDto;
import com.ludex.backend.game.dto.StoreListingDto;
import com.ludex.backend.pricing.Store;
import com.ludex.backend.pricing.StoreListing;
import com.ludex.backend.pricing.StoreListingRepository;
import jakarta.persistence.EntityNotFoundException;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class GameService {

    private final GameRepository gameRepository;
    private final StoreListingRepository storeListingRepository;
    private final GameRatingRepository gameRatingRepository;

    public GameService(
            GameRepository gameRepository,
            StoreListingRepository storeListingRepository,
            GameRatingRepository gameRatingRepository) {
        this.gameRepository = gameRepository;
        this.storeListingRepository = storeListingRepository;
        this.gameRatingRepository = gameRatingRepository;
    }

    public Page<GameSummaryDto> search(String search, Pageable pageable) {
        Page<Game> games = (search == null || search.isBlank())
                ? gameRepository.findAll(pageable)
                : gameRepository.findByNameContainingIgnoreCase(search, pageable);

        List<UUID> gameIds = games.getContent().stream().map(Game::getId).toList();
        Map<UUID, StoreListing> lowestPriceByGameId = lowestPriceByGameId(gameIds);

        return games.map(game -> toSummaryDto(game, lowestPriceByGameId.get(game.getId())));
    }

    public GameDetailDto getBySlug(String slug) {
        Game game = gameRepository.findBySlug(slug)
                .orElseThrow(() -> new EntityNotFoundException("Game not found: " + slug));
        List<StoreListing> listings = storeListingRepository.findByGameIdAndAvailableTrue(game.getId());
        List<GameRating> ratings = gameRatingRepository.findByGameId(game.getId());
        return toDetailDto(game, listings, ratings);
    }

    @Transactional
    public GameDetailDto setLudexPrice(String slug, BigDecimal price, String currency) {
        Game game = gameRepository.findBySlug(slug)
                .orElseThrow(() -> new EntityNotFoundException("Game not found: " + slug));

        StoreListing listing = storeListingRepository.findByGameIdAndStore(game.getId(), Store.LUDEX)
                .orElseGet(() -> new StoreListing(game, Store.LUDEX));
        listing.setCurrentPrice(price);
        listing.setCurrency(currency == null || currency.isBlank() ? "BRL" : currency);
        listing.setAvailable(true);
        listing.setCapturedAt(Instant.now());
        storeListingRepository.save(listing);

        return getBySlug(slug);
    }

    @Transactional
    public GameDetailDto removeLudexPrice(String slug) {
        Game game = gameRepository.findBySlug(slug)
                .orElseThrow(() -> new EntityNotFoundException("Game not found: " + slug));

        storeListingRepository.findByGameIdAndStore(game.getId(), Store.LUDEX)
                .ifPresent(listing -> {
                    listing.setAvailable(false);
                    storeListingRepository.save(listing);
                });

        return getBySlug(slug);
    }

    public List<GameRecommendationDto> findSimilar(String slug, int limit) {
        Game game = gameRepository.findBySlug(slug)
                .orElseThrow(() -> new EntityNotFoundException("Game not found: " + slug));

        List<Game> similar = gameRepository.findSimilarByGenres(game.getId(), limit);
        List<UUID> gameIds = similar.stream().map(Game::getId).toList();
        Map<UUID, StoreListing> lowestPriceByGameId = lowestPriceByGameId(gameIds);

        return similar.stream()
                .map(g -> new GameRecommendationDto(
                        g.getId(),
                        g.getSlug(),
                        g.getName(),
                        g.getCoverUrl(),
                        toPriceDto(lowestPriceByGameId.get(g.getId()))))
                .toList();
    }

    private Map<UUID, StoreListing> lowestPriceByGameId(List<UUID> gameIds) {
        if (gameIds.isEmpty()) {
            return Map.of();
        }
        Comparator<StoreListing> byPrice = Comparator.comparing(
                StoreListing::getCurrentPrice, Comparator.nullsLast(Comparator.naturalOrder()));

        return storeListingRepository.findByGameIdInAndAvailableTrue(gameIds).stream()
                .filter(listing -> listing.getCurrentPrice() != null)
                .collect(Collectors.groupingBy(
                        listing -> listing.getGame().getId(),
                        Collectors.collectingAndThen(
                                Collectors.minBy(byPrice),
                                optional -> optional.orElse(null))));
    }

    private GameSummaryDto toSummaryDto(Game game, StoreListing lowest) {
        return new GameSummaryDto(
                game.getId(),
                game.getSlug(),
                game.getName(),
                game.getCoverUrl(),
                sortedNames(game.getGenres().stream().map(g -> g.getName())),
                sortedNames(game.getPlatforms().stream().map(p -> p.getName())),
                toPriceDto(lowest));
    }

    private PriceDto toPriceDto(StoreListing listing) {
        return listing == null
                ? null
                : new PriceDto(listing.getStore().name(), listing.getCurrentPrice(), listing.getCurrency());
    }

    private GameDetailDto toDetailDto(Game game, List<StoreListing> listings, List<GameRating> ratings) {
        List<StoreListingDto> storeListings = listings.stream()
                .sorted(Comparator.comparing(
                        StoreListing::getCurrentPrice, Comparator.nullsLast(Comparator.naturalOrder())))
                .map(listing -> new StoreListingDto(
                        listing.getStore().name(),
                        listing.getCurrentPrice(),
                        listing.getCurrency(),
                        listing.getExternalUrl(),
                        listing.getCapturedAt()))
                .toList();

        List<RatingDto> ratingDtos = ratings.stream()
                .sorted(Comparator.comparing(GameRating::getScore, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(rating -> new RatingDto(rating.getSource(), rating.getScore(), rating.getRatingCount(), rating.getUrl()))
                .toList();

        PlayerStatsDto players = hasPlayerStats(game)
                ? new PlayerStatsDto(game.getPlayerRecent(), game.getPlayerDay(), game.getPlayerWeek(), game.getPlayerPeak())
                : null;

        return new GameDetailDto(
                game.getId(),
                game.getSlug(),
                game.getName(),
                game.getCoverUrl(),
                game.getReleaseDate(),
                sortedNames(game.getGenres().stream().map(g -> g.getName())),
                sortedNames(game.getPlatforms().stream().map(p -> p.getName())),
                storeListings,
                game.getTags(),
                game.getDeveloper(),
                game.getPublisher(),
                game.getEarlyAccess(),
                game.getAchievements(),
                game.getTradingCards(),
                players,
                ratingDtos,
                game.getItadUrl());
    }

    private boolean hasPlayerStats(Game game) {
        return game.getPlayerRecent() != null
                || game.getPlayerDay() != null
                || game.getPlayerWeek() != null
                || game.getPlayerPeak() != null;
    }

    private List<String> sortedNames(java.util.stream.Stream<String> names) {
        return names.sorted().toList();
    }
}
