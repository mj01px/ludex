package com.ludex.backend.admin.dto;

import java.time.Instant;
import java.util.UUID;

public record AdminUserDto(
        UUID id,
        String email,
        String displayName,
        UUID roleId,
        String roleName,
        boolean active,
        /** Whether the account confirmed its e-mail — the real distinction between
         *  accounts, unlike {@code active}, which the soft-delete filter pins to true. */
        boolean emailVerified,
        Instant createdAt) {
}
