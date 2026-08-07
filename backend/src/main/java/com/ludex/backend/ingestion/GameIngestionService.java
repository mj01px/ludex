package com.ludex.backend.ingestion;

import com.ludex.backend.game.Game;
import com.ludex.backend.game.GameRating;
import com.ludex.backend.game.GameRatingRepository;
import com.ludex.backend.game.GameRepository;
import com.ludex.backend.game.Slugs;
import com.ludex.backend.ingestion.itad.ItadClient;
import com.ludex.backend.ingestion.itad.ItadCompany;
import com.ludex.backend.ingestion.itad.ItadDeal;
import com.ludex.backend.ingestion.itad.ItadGame;
import com.ludex.backend.ingestion.itad.ItadGameInfo;
import com.ludex.backend.ingestion.itad.ItadPriceEntry;
import com.ludex.backend.ingestion.itad.ItadReview;
import com.ludex.backend.pricing.PriceHistory;
import com.ludex.backend.pricing.PriceHistoryRepository;
import com.ludex.backend.pricing.Store;
import com.ludex.backend.pricing.StoreListing;
import com.ludex.backend.pricing.StoreListingRepository;
import java.time.Instant;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class GameIngestionService {

    private static final Logger log = LoggerFactory.getLogger(GameIngestionService.class);

    private static final Map<Integer, Store> ITAD_SHOP_TO_STORE = Map.of(
            61, Store.STEAM,
            16, Store.EPIC,
            50, Store.NUUVEM);

    private static final List<Integer> TRACKED_SHOP_IDS = List.copyOf(ITAD_SHOP_TO_STORE.keySet());

    private final ItadClient itadClient;
    private final GameRepository gameRepository;
    private final StoreListingRepository storeListingRepository;
    private final PriceHistoryRepository priceHistoryRepository;
    private final GameRatingRepository gameRatingRepository;

    public GameIngestionService(
            ItadClient itadClient,
            GameRepository gameRepository,
            StoreListingRepository storeListingRepository,
            PriceHistoryRepository priceHistoryRepository,
            GameRatingRepository gameRatingRepository) {
        this.itadClient = itadClient;
        this.gameRepository = gameRepository;
        this.storeListingRepository = storeListingRepository;
        this.priceHistoryRepository = priceHistoryRepository;
        this.gameRatingRepository = gameRatingRepository;
    }

    @Transactional
    public Game ingestBySteamAppId(long steamAppId) {
        ItadGame itadGame = itadClient.lookupBySteamAppId(steamAppId)
                .orElseThrow(() -> new GameNotFoundOnItadException("No ITAD listing for Steam app id " + steamAppId));

        Game game = gameRepository.findBySteamAppId(steamAppId).orElseGet(Game::new);
        boolean isNew = game.getId() == null;

        game.setName(itadGame.title());
        game.setSteamAppId(steamAppId);
        game.setItadId(itadGame.id());
        resolveCoverUrl(itadGame).ifPresent(game::setCoverUrl);
        if (isNew) {
            game.setSlug(uniqueSlug(itadGame.title(), steamAppId));
        }

        game = gameRepository.save(game);
        sync(game);
        return game;
    }

    @Transactional
    public void sync(Game game) {
        syncInfo(game);
        syncPrices(game);
    }

    @Transactional
    public void syncInfo(Game game) {
        if (game.getItadId() == null) {
            return;
        }

        itadClient.fetchGameInfo(game.getItadId()).ifPresent(info -> {
            game.setTags(info.tags() == null ? List.of() : info.tags());
            game.setDeveloper(firstCompanyName(info.developers()));
            game.setPublisher(firstCompanyName(info.publishers()));
            game.setEarlyAccess(info.earlyAccess());
            game.setAchievements(info.achievements());
            game.setTradingCards(info.tradingCards());
            if (info.releaseDate() != null) {
                game.setReleaseDate(info.releaseDate());
            }
            if (info.players() != null) {
                game.setPlayerRecent(info.players().recent());
                game.setPlayerDay(info.players().day());
                game.setPlayerWeek(info.players().week());
                game.setPlayerPeak(info.players().peak());
            }
            if (info.urls() != null) {
                game.setItadUrl(info.urls().game());
            }
            game.setInfoSyncedAt(Instant.now());
            gameRepository.save(game);

            for (ItadReview review : info.reviews()) {
                upsertRating(game, review);
            }
        });
    }

    private void upsertRating(Game game, ItadReview review) {
        GameRating rating = gameRatingRepository.findByGameIdAndSource(game.getId(), review.source())
                .orElseGet(() -> new GameRating(game, review.source()));
        rating.setScore(review.score());
        rating.setRatingCount(review.count());
        rating.setUrl(review.url());
        gameRatingRepository.save(rating);
    }

    private String firstCompanyName(List<ItadCompany> companies) {
        return companies == null || companies.isEmpty() ? null : companies.get(0).name();
    }

    @Transactional
    public void syncPrices(Game game) {
        if (game.getItadId() == null) {
            return;
        }

        List<ItadPriceEntry> entries = itadClient.fetchPrices(List.of(game.getItadId()), TRACKED_SHOP_IDS);
        Set<Store> seenStores = EnumSet.noneOf(Store.class);

        for (ItadPriceEntry entry : entries) {
            for (ItadDeal deal : entry.deals()) {
                Store store = ITAD_SHOP_TO_STORE.get(deal.shop().id());
                if (store == null) {
                    continue;
                }
                upsertListing(game, store, deal);
                seenStores.add(store);
            }
        }

        markMissingListingsUnavailable(game, seenStores);
    }

    private void upsertListing(Game game, Store store, ItadDeal deal) {
        StoreListing listing = storeListingRepository.findByGameIdAndStore(game.getId(), store)
                .orElseGet(() -> new StoreListing(game, store));

        listing.setCurrentPrice(deal.price().amount());
        listing.setCurrency(deal.price().currency());
        listing.setExternalUrl(deal.url());
        listing.setCapturedAt(deal.timestamp() != null ? deal.timestamp() : Instant.now());
        listing.setAvailable(true);
        listing = storeListingRepository.save(listing);

        priceHistoryRepository.save(new PriceHistory(listing, listing.getCurrentPrice(), listing.getCurrency()));
    }

    private void markMissingListingsUnavailable(Game game, Set<Store> seenStores) {
        for (Store store : ITAD_SHOP_TO_STORE.values()) {
            if (seenStores.contains(store)) {
                continue;
            }
            storeListingRepository.findByGameIdAndStore(game.getId(), store)
                    .filter(StoreListing::isAvailable)
                    .ifPresent(listing -> {
                        listing.setAvailable(false);
                        storeListingRepository.save(listing);
                    });
        }
    }

    private Optional<String> resolveCoverUrl(ItadGame itadGame) {
        if (itadGame.assets() == null) {
            return Optional.empty();
        }
        String cover = itadGame.assets().boxart() != null ? itadGame.assets().boxart() : itadGame.assets().banner600();
        return Optional.ofNullable(cover);
    }

    private String uniqueSlug(String title, long steamAppId) {
        String base = Slugs.slugify(title);
        if (gameRepository.findBySlug(base).isEmpty()) {
            return base;
        }
        log.warn("Slug collision for '{}', disambiguating with steam app id {}", title, steamAppId);
        return base + "-" + steamAppId;
    }
}
