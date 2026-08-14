package com.ludex.backend.admin.dto;

import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.UUID;

public record UpsertRoleRequest(
        @NotBlank String name, String description, List<UUID> permissionIds) {
}
