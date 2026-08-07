package com.ludex.backend.game.dto;

import java.util.UUID;

public record GameLookupResultDto(UUID itadId, String title, String coverUrl, boolean alreadyInCatalog) {
}
