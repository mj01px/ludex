package com.ludex.backend.admin;

import com.ludex.backend.admin.dto.PermissionDto;
import com.ludex.backend.admin.dto.RoleDto;
import com.ludex.backend.admin.dto.UpsertRoleRequest;
import com.ludex.backend.common.web.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin")
public class AdminRoleController {

    private final AdminService adminService;

    public AdminRoleController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/roles")
    public ApiResponse<List<RoleDto>> listRoles() {
        return ApiResponse.of(adminService.listRoles());
    }

    @PostMapping("/roles")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<RoleDto> createRole(@Valid @RequestBody UpsertRoleRequest request) {
        return ApiResponse.of(adminService.createRole(request));
    }

    @PutMapping("/roles/{roleId}")
    public ApiResponse<RoleDto> updateRole(@PathVariable UUID roleId, @Valid @RequestBody UpsertRoleRequest request) {
        return ApiResponse.of(adminService.updateRole(roleId, request));
    }

    @DeleteMapping("/roles/{roleId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteRole(@PathVariable UUID roleId) {
        adminService.deleteRole(roleId);
    }

    @GetMapping("/permissions")
    public ApiResponse<List<PermissionDto>> listPermissions() {
        return ApiResponse.of(adminService.listPermissions());
    }
}
