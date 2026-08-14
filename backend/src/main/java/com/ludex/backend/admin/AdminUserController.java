package com.ludex.backend.admin;

import com.ludex.backend.admin.dto.AdminUserDto;
import com.ludex.backend.admin.dto.AssignRoleRequest;
import com.ludex.backend.auth.AuthenticatedUser;
import com.ludex.backend.common.web.ApiResponse;
import com.ludex.backend.common.web.PagedResponse;
import jakarta.validation.Valid;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin/users")
public class AdminUserController {

    private static final int MAX_PER_PAGE = 100;

    private final AdminService adminService;

    public AdminUserController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping
    public PagedResponse<AdminUserDto> search(
            @RequestParam(required = false) String email,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int perPage) {
        int size = Math.min(Math.max(perPage, 1), MAX_PER_PAGE);
        var pageable = PageRequest.of(Math.max(page, 0), size, Sort.by("email").ascending());
        return PagedResponse.of(adminService.searchUsers(email, pageable));
    }

    @PatchMapping("/{userId}/role")
    public ApiResponse<AdminUserDto> assignRole(
            @PathVariable UUID userId,
            @Valid @RequestBody AssignRoleRequest request,
            @AuthenticationPrincipal AuthenticatedUser principal) {
        return ApiResponse.of(adminService.assignRole(userId, request.roleId(), principal.id()));
    }
}
