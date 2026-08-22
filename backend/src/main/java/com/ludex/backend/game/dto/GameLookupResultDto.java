package com.ludex.backend.game.dto;

import java.util.UUID;

public record GameLookupResultDto(
        UUID itadId,
        String title,
        String coverUrl,
        boolean alreadyInCatalog,
        /** Catalog slug when the game is already in, so the result can link to it. */
        String slug) {
}
