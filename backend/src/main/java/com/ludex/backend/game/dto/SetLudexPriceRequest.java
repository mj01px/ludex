package com.ludex.backend.game.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record SetLudexPriceRequest(
        @NotNull @DecimalMin(value = "0.0", inclusive = false) BigDecimal price, String currency) {
}
