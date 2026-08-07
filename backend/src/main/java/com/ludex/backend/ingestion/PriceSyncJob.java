package com.ludex.backend.ingestion;

import com.ludex.backend.game.Game;
import com.ludex.backend.game.GameRepository;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class PriceSyncJob {

    private static final Logger log = LoggerFactory.getLogger(PriceSyncJob.class);

    private final GameRepository gameRepository;
    private final GameIngestionService gameIngestionService;

    public PriceSyncJob(GameRepository gameRepository, GameIngestionService gameIngestionService) {
        this.gameRepository = gameRepository;
        this.gameIngestionService = gameIngestionService;
    }

    @Scheduled(cron = "${itad.sync-cron}")
    public void syncAllPrices() {
        List<Game> games = gameRepository.findByItadIdIsNotNull();
        log.info("Starting scheduled price sync for {} games", games.size());

        for (Game game : games) {
            try {
                gameIngestionService.syncPrices(game);
            } catch (Exception ex) {
                log.error("Failed to sync prices for game '{}'", game.getSlug(), ex);
            }
        }

        log.info("Finished scheduled price sync");
    }
}
