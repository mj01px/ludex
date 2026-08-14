package com.ludex.backend.admin.dto;

import java.util.UUID;

public record PermissionDto(UUID id, String key, String description) {
}
