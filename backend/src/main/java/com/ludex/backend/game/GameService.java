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
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Predicate;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class GameService {

    private final GameRepository gameRepository;
    private final StoreListingRepository storeListingRepository;
    private final GameRatingRepository gameRatingRepository;
    private final GenreRepository genreRepository;

    public GameService(
            GameRepository gameRepository,
            StoreListingRepository storeListingRepository,
            GameRatingRepository gameRatingRepository,
            GenreRepository genreRepository) {
        this.gameRepository = gameRepository;
        this.storeListingRepository = storeListingRepository;
        this.gameRatingRepository = gameRatingRepository;
        this.genreRepository = genreRepository;
    }

    /**
     * Lists the catalog, optionally filtered by name and/or genre and ordered by
     * {@code sort}. Filtering, sorting (including by computed lowest price) and
     * paging happen in memory: the curated catalog is small, and this keeps a
     * single readable path instead of an aggregate SQL query per sort option.
     */
    public Page<GameSummaryDto> search(String search, String genre, GameSort sort, Pageable pageable) {
        List<Game> candidates = (search == null || search.isBlank())
                ? gameRepository.findAllWithGraph()
                : gameRepository.findByNameContainingIgnoreCase(search);

        if (genre != null && !genre.isBlank()) {
            String wanted = genre.trim();
            candidates = candidates.stream()
                    .filter(game -> game.getGenres().stream()
                            .anyMatch(g -> g.getName().equalsIgnoreCase(wanted)))
                    .toList();
        }

        List<UUID> gameIds = candidates.stream().map(Game::getId).toList();
        Map<UUID, List<StoreListing>> listingsByGameId = listingsByGameId(gameIds);
        Map<UUID, StoreListing> lowestPriceByGameId = cheapestPerGame(listingsByGameId, listing -> true);

        List<Game> ordered = candidates.stream()
                .sorted(comparatorFor(sort, lowestPriceByGameId))
                .toList();

        int total = ordered.size();
        int from = Math.min((int) pageable.getOffset(), total);
        int to = Math.min(from + pageable.getPageSize(), total);
        List<GameSummaryDto> pageContent = ordered.subList(from, to).stream()
                .map(game -> toSummaryDto(
                        game,
                        lowestPriceByGameId.get(game.getId()),
                        listingsByGameId.getOrDefault(game.getId(), List.of())))
                .toList();

        return new PageImpl<>(pageContent, pageable, total);
    }

    /**
     * Summary rows for a known set of games, keeping the order given. The
     * catalog builds its own rows inline because it needs the price map to sort
     * before paging; this serves callers that already know which games they
     * want and in which order, like the favourites list.
     */
    public List<GameSummaryDto> toSummaries(List<Game> games) {
        List<UUID> gameIds = games.stream().map(Game::getId).toList();
        Map<UUID, List<StoreListing>> listingsByGameId = listingsByGameId(gameIds);
        Map<UUID, StoreListing> lowestPriceByGameId = cheapestPerGame(listingsByGameId, listing -> true);

        return games.stream()
                .map(game -> toSummaryDto(
                        game,
                        lowestPriceByGameId.get(game.getId()),
                        listingsByGameId.getOrDefault(game.getId(), List.of())))
                .toList();
    }

    /** Distinct genre names, alphabetically — powers the catalog filter. */
    public List<String> listGenres() {
        return genreRepository.findAllByOrderByNameAsc().stream().map(Genre::getName).toList();
    }

    private Comparator<Game> comparatorFor(GameSort sort, Map<UUID, StoreListing> lowestPriceByGameId) {
        Comparator<Game> byName = Comparator.comparing(Game::getName, String.CASE_INSENSITIVE_ORDER);
        // Games without a price sort last for every price/recency option, so the
        // "interesting" rows are never buried under blanks.
        Comparator<Game> byPriceAsc = Comparator.comparing(
                (Game game) -> priceOf(game, lowestPriceByGameId), Comparator.nullsLast(Comparator.naturalOrder()));
        Comparator<Game> byPriceDesc = Comparator.comparing(
                (Game game) -> priceOf(game, lowestPriceByGameId), Comparator.nullsLast(Comparator.reverseOrder()));
        Comparator<Game> byRecent = Comparator.comparing(
                Game::getReleaseDate, Comparator.nullsLast(Comparator.reverseOrder()));

        return switch (sort) {
            case NAME_ASC -> byName;
            case NAME_DESC -> byName.reversed();
            case PRICE_ASC -> byPriceAsc.thenComparing(byName);
            case PRICE_DESC -> byPriceDesc.thenComparing(byName);
            case RECENT -> byRecent.thenComparing(byName);
        };
    }

    private BigDecimal priceOf(Game game, Map<UUID, StoreListing> lowestPriceByGameId) {
        StoreListing listing = lowestPriceByGameId.get(game.getId());
        return listing == null ? null : listing.getCurrentPrice();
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
        Map<UUID, StoreListing> lowestPriceByGameId = cheapestPerGame(listingsByGameId(gameIds), listing -> true);

        return similar.stream()
                .map(g -> new GameRecommendationDto(
                        g.getId(),
                        g.getSlug(),
                        g.getName(),
                        g.getCoverUrl(),
                        toPriceDto(lowestPriceByGameId.get(g.getId()))))
                .toList();
    }

    /**
     * Every priced listing for these games, in one query. The admin pricing table
     * needs the market low and Ludex's own price per row, so the page derives all
     * of them from this instead of fetching a detail per game.
     */
    private Map<UUID, List<StoreListing>> listingsByGameId(List<UUID> gameIds) {
        if (gameIds.isEmpty()) {
            return Map.of();
        }
        return storeListingRepository.findByGameIdInAndAvailableTrue(gameIds).stream()
                .filter(listing -> listing.getCurrentPrice() != null)
                .collect(Collectors.groupingBy(listing -> listing.getGame().getId()));
    }

    private Map<UUID, StoreListing> cheapestPerGame(
            Map<UUID, List<StoreListing>> listingsByGameId, Predicate<StoreListing> filter) {
        Map<UUID, StoreListing> cheapest = new HashMap<>();
        listingsByGameId.forEach((gameId, listings) -> cheapestOf(listings, filter)
                .ifPresent(listing -> cheapest.put(gameId, listing)));
        return cheapest;
    }

    private static Optional<StoreListing> cheapestOf(
            List<StoreListing> listings, Predicate<StoreListing> filter) {
        return listings.stream().filter(filter).min(Comparator.comparing(StoreListing::getCurrentPrice));
    }

    private GameSummaryDto toSummaryDto(Game game, StoreListing lowest, List<StoreListing> listings) {
        StoreListing lowestMarket = cheapestOf(listings, l -> l.getStore() != Store.LUDEX).orElse(null);
        StoreListing ludex = listings.stream().filter(l -> l.getStore() == Store.LUDEX).findFirst().orElse(null);

        return new GameSummaryDto(
                game.getId(),
                game.getSlug(),
                game.getName(),
                game.getCoverUrl(),
                sortedNames(game.getGenres().stream().map(g -> g.getName())),
                sortedNames(game.getPlatforms().stream().map(p -> p.getName())),
                toPriceDto(lowest),
                toPriceDto(lowestMarket),
                toPriceDto(ludex));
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
