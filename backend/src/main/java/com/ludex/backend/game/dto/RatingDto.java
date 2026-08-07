package com.ludex.backend.game.dto;

import java.math.BigDecimal;

public record RatingDto(String source, BigDecimal score, Integer count, String url) {
}
