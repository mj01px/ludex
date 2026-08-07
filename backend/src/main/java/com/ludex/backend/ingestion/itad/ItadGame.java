package com.ludex.backend.ingestion.itad;

import java.util.UUID;

public record ItadGame(UUID id, String slug, String title, String type, boolean mature, ItadAssets assets) {
}
