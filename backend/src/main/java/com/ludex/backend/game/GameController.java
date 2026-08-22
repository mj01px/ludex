package com.ludex.backend.game;

import com.ludex.backend.common.web.ApiResponse;
import com.ludex.backend.common.web.PagedResponse;
import com.ludex.backend.game.dto.GameDetailDto;
import com.ludex.backend.game.dto.GameLookupResultDto;
import com.ludex.backend.game.dto.GameRecommendationDto;
import com.ludex.backend.game.dto.GameSummaryDto;
import com.ludex.backend.game.dto.IngestGameRequest;
import com.ludex.backend.game.dto.SetLudexPriceRequest;
import com.ludex.backend.ingestion.GameIngestionService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/games")
public class GameController {

    private static final int MAX_PER_PAGE = 100;

    private final GameService gameService;
    private final GameIngestionService gameIngestionService;

    public GameController(GameService gameService, GameIngestionService gameIngestionService) {
        this.gameService = gameService;
        this.gameIngestionService = gameIngestionService;
    }

    @GetMapping
    public PagedResponse<GameSummaryDto> list(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String genre,
            @RequestParam(defaultValue = "name_asc") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int perPage) {
        int size = Math.min(Math.max(perPage, 1), MAX_PER_PAGE);
        // Ordering is applied in the service (it needs the computed lowest price),
        // so the pageable itself carries no Sort.
        var pageable = PageRequest.of(Math.max(page, 0), size);
        return PagedResponse.of(gameService.search(search, genre, GameSort.from(sort), pageable));
    }

    @GetMapping("/genres")
    public ApiResponse<List<String>> genres() {
        return ApiResponse.of(gameService.listGenres());
    }

    @GetMapping("/{slug}")
    public ApiResponse<GameDetailDto> detail(@PathVariable String slug) {
        return ApiResponse.of(gameService.getBySlug(slug));
    }

    @GetMapping("/{slug}/similar")
    public ApiResponse<List<GameRecommendationDto>> similar(
            @PathVariable String slug, @RequestParam(defaultValue = "6") int limit) {
        int size = Math.min(Math.max(limit, 1), 12);
        return ApiResponse.of(gameService.findSimilar(slug, size));
    }

    @GetMapping("/lookup")
    public ApiResponse<List<GameLookupResultDto>> lookup(
            @RequestParam String title, @RequestParam(defaultValue = "10") int limit) {
        int size = Math.min(Math.max(limit, 1), 50);
        return ApiResponse.of(gameIngestionService.search(title, size));
    }

    @PostMapping
    public ApiResponse<GameDetailDto> ingest(@RequestBody IngestGameRequest request) {
        Game game;
        if (request.itadId() != null) {
            game = gameIngestionService.ingestByItadId(request.itadId());
        } else if (request.steamAppId() != null) {
            game = gameIngestionService.ingestBySteamAppId(request.steamAppId());
        } else {
            throw new IllegalArgumentException("Either steamAppId or itadId is required");
        }
        return ApiResponse.of(gameService.getBySlug(game.getSlug()));
    }

    @PutMapping("/{slug}/ludex-price")
    public ApiResponse<GameDetailDto> setLudexPrice(
            @PathVariable String slug, @Valid @RequestBody SetLudexPriceRequest request) {
        return ApiResponse.of(gameService.setLudexPrice(slug, request.price(), request.currency()));
    }

    @DeleteMapping("/{slug}/ludex-price")
    public ApiResponse<GameDetailDto> removeLudexPrice(@PathVariable String slug) {
        return ApiResponse.of(gameService.removeLudexPrice(slug));
    }
}
