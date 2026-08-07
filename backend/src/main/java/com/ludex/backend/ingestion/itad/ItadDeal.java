package com.ludex.backend.ingestion.itad;

import java.time.Instant;

public record ItadDeal(ItadShop shop, ItadMoney price, ItadMoney regular, Integer cut, String url, Instant timestamp) {
}
