package com.ludex.backend.auth.dto;

import java.util.List;
import java.util.UUID;

public record UserDto(
        UUID id,
        String email,
        String displayName,
        String role,
        List<String> permissions,
        /** Whether the account confirmed its e-mail. */
        boolean emailVerified) {
}
