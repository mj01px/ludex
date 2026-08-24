package com.ludex.backend.admin;

import com.ludex.backend.access.Permission;
import com.ludex.backend.access.PermissionRepository;
import com.ludex.backend.access.Role;
import com.ludex.backend.access.RoleRepository;
import com.ludex.backend.admin.dto.AdminUserDto;
import com.ludex.backend.admin.dto.PermissionDto;
import com.ludex.backend.admin.dto.RoleDto;
import com.ludex.backend.admin.dto.UpsertRoleRequest;
import com.ludex.backend.user.AppUser;
import com.ludex.backend.user.AppUserRepository;
import jakarta.persistence.EntityNotFoundException;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AdminService {

    private final AppUserRepository appUserRepository;
    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;

    public AdminService(
            AppUserRepository appUserRepository,
            RoleRepository roleRepository,
            PermissionRepository permissionRepository) {
        this.appUserRepository = appUserRepository;
        this.roleRepository = roleRepository;
        this.permissionRepository = permissionRepository;
    }

    public Page<AdminUserDto> searchUsers(String email, Pageable pageable) {
        Page<AppUser> users = (email == null || email.isBlank())
                ? appUserRepository.findAll(pageable)
                : appUserRepository.findByEmailContainingIgnoreCase(email, pageable);
        return users.map(this::toAdminUserDto);
    }

    @Transactional
    public AdminUserDto assignRole(UUID targetUserId, UUID roleId, UUID actingUserId) {
        if (targetUserId.equals(actingUserId)) {
            throw new IllegalArgumentException("You cannot change your own role");
        }
        AppUser user = appUserRepository.findById(targetUserId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + targetUserId));
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new EntityNotFoundException("Role not found: " + roleId));
        user.setRole(role);
        return toAdminUserDto(appUserRepository.save(user));
    }

    public List<RoleDto> listRoles() {
        Map<UUID, Long> headcount = appUserRepository.countUsersByRole().stream()
                .collect(Collectors.toMap(
                        AppUserRepository.RoleHeadcount::getRoleId, AppUserRepository.RoleHeadcount::getTotal));

        return roleRepository.findAll().stream()
                .sorted(Comparator.comparing(Role::getName))
                .map(role -> toRoleDto(role, headcount.getOrDefault(role.getId(), 0L)))
                .toList();
    }

    public List<PermissionDto> listPermissions() {
        return permissionRepository.findAll().stream()
                .map(p -> new PermissionDto(p.getId(), p.getKey(), p.getDescription()))
                .sorted(Comparator.comparing(PermissionDto::key))
                .toList();
    }

    @Transactional
    public RoleDto createRole(UpsertRoleRequest request) {
        if (roleRepository.existsByNameIgnoreCase(request.name())) {
            throw new IllegalArgumentException("Role already exists: " + request.name());
        }
        Role role = new Role();
        role.setName(request.name());
        role.setDescription(request.description());
        role.setPermissions(resolvePermissions(request.permissionIds()));
        return toRoleDto(roleRepository.save(role));
    }

    @Transactional
    public RoleDto updateRole(UUID roleId, UpsertRoleRequest request) {
        Role role = roleRepository.findById(roleId)
                .orElseThrow(() -> new EntityNotFoundException("Role not found: " + roleId));
        boolean nameTaken = !role.getName().equalsIgnoreCase(request.name())
                && roleRepository.existsByNameIgnoreCase(request.name());
        if (nameTaken) {
            throw new IllegalArgumentException("Role already exists: " + request.name());
        }
        role.setName(request.name());
        role.setDescription(request.description());
        role.setPermissions(resolvePermissions(request.permissionIds()));
        return toRoleDto(roleRepository.save(role));
    }

    @Transactional
    public void deleteRole(UUID roleId) {
        if (!roleRepository.existsById(roleId)) {
            throw new EntityNotFoundException("Role not found: " + roleId);
        }
        if (appUserRepository.existsByRoleId(roleId)) {
            throw new IllegalArgumentException("Cannot delete a role that still has users assigned to it");
        }
        roleRepository.deleteById(roleId);
    }

    private Set<Permission> resolvePermissions(List<UUID> permissionIds) {
        if (permissionIds == null || permissionIds.isEmpty()) {
            return new HashSet<>();
        }
        List<Permission> found = permissionRepository.findAllById(permissionIds);
        if (found.size() != Set.copyOf(permissionIds).size()) {
            throw new IllegalArgumentException("One or more permission ids are invalid");
        }
        return new HashSet<>(found);
    }

    private AdminUserDto toAdminUserDto(AppUser user) {
        return new AdminUserDto(
                user.getId(),
                user.getEmail(),
                user.getDisplayName(),
                user.getRole().getId(),
                user.getRole().getName(),
                user.getDeletedAt() == null,
                user.isEmailVerified(),
                user.getCreatedAt());
    }

    private RoleDto toRoleDto(Role role) {
        return toRoleDto(role, appUserRepository.countByRoleId(role.getId()));
    }

    private RoleDto toRoleDto(Role role, long userCount) {
        List<PermissionDto> permissions = role.getPermissions().stream()
                .map(p -> new PermissionDto(p.getId(), p.getKey(), p.getDescription()))
                .sorted(Comparator.comparing(PermissionDto::key))
                .toList();
        return new RoleDto(role.getId(), role.getName(), role.getDescription(), permissions, userCount);
    }
}
