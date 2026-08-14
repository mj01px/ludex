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
        Instant createdAt) {
}
