package com.ludex.backend.ingestion.itad;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record ItadGameInfo(
        UUID id,
        String title,
        ItadAssets assets,
        Long appid,
        boolean earlyAccess,
        boolean achievements,
        boolean tradingCards,
        List<String> tags,
        LocalDate releaseDate,
        List<ItadCompany> developers,
        List<ItadCompany> publishers,
        List<ItadReview> reviews,
        ItadPlayers players,
        ItadUrls urls) {
}
