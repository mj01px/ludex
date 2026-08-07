package com.ludex.backend.ingestion.itad;

import java.math.BigDecimal;

public record ItadMoney(BigDecimal amount, String currency) {
}
