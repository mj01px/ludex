package com.ludex.backend.game.dto;

import java.util.UUID;

public record GameRecommendationDto(UUID id, String slug, String name, String coverUrl, PriceDto lowestPrice) {
}
