package com.ludex.backend.shop.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record OrderDto(
        UUID id,
        Instant placedAt,
        BigDecimal total,
        String currency,
        List<OrderItemDto> items) {
}
