package com.ludex.backend.ingestion.itad;

import java.math.BigDecimal;

public record ItadReview(BigDecimal score, String source, Integer count, String url) {
}
