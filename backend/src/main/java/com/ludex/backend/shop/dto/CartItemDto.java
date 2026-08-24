package com.ludex.backend.shop.dto;

import java.math.BigDecimal;
import java.util.UUID;

public record CartItemDto(
        UUID gameId,
        String slug,
        String name,
        String coverUrl,
        BigDecimal price,
        String currency) {
}
