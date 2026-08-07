package com.ludex.backend.game.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record IngestGameRequest(@NotNull @Positive Long steamAppId) {
}
