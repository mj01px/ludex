package com.ludex.backend.user;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AppUserRepository extends JpaRepository<AppUser, UUID> {

    Optional<AppUser> findByEmail(String email);

    Page<AppUser> findByEmailContainingIgnoreCase(String email, Pageable pageable);

    boolean existsByRoleId(UUID roleId);

    long countByRoleId(UUID roleId);

    /** Headcount per role in one query, so the roles screen isn't N+1. */
    @Query("SELECT u.role.id AS roleId, count(u) AS total FROM AppUser u GROUP BY u.role.id")
    List<RoleHeadcount> countUsersByRole();

    interface RoleHeadcount {
        UUID getRoleId();

        long getTotal();
    }
}
