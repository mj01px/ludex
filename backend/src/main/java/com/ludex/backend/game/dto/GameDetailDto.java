package com.ludex.backend.game.dto;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record GameDetailDto(
        UUID id,
        String slug,
        String name,
        String coverUrl,
        LocalDate releaseDate,
        List<String> genres,
        List<String> platforms,
        List<StoreListingDto> storeListings,
        List<String> tags,
        String developer,
        String publisher,
        Boolean earlyAccess,
        Boolean achievements,
        Boolean tradingCards,
        PlayerStatsDto players,
        List<RatingDto> ratings,
        String itadUrl) {
}
