package com.ludex.backend.admin.dto;

import java.util.List;
import java.util.UUID;

public record RoleDto(
        UUID id,
        String name,
        String description,
        List<PermissionDto> permissions,
        /** How many accounts currently hold this role. */
        long userCount) {
}
