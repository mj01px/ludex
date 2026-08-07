package com.ludex.backend.game.dto;

import java.util.UUID;

public record IngestGameRequest(Long steamAppId, UUID itadId) {
}
