package com.ludex.backend.shop.dto;

import java.math.BigDecimal;
import java.util.List;

/** The user's cart with its running total, priced at today's Ludex price. */
public record CartDto(List<CartItemDto> items, BigDecimal total, String currency) {
}
