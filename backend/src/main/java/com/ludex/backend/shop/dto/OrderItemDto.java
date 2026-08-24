package com.ludex.backend.shop.dto;

import java.math.BigDecimal;

public record OrderItemDto(String slug, String name, String coverUrl, BigDecimal price, String currency) {
}
