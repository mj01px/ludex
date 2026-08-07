package com.ludex.backend.ingestion.itad;

import java.util.List;
import java.util.UUID;

public record ItadPriceEntry(UUID id, List<ItadDeal> deals) {
}
