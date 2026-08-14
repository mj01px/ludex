package com.ludex.backend.user;

import java.util.Optional;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppUserRepository extends JpaRepository<AppUser, UUID> {

    Optional<AppUser> findByEmail(String email);

    Page<AppUser> findByEmailContainingIgnoreCase(String email, Pageable pageable);

    boolean existsByRoleId(UUID roleId);
}
