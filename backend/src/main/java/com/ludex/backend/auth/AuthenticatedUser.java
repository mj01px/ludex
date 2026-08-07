package com.ludex.backend.auth;

import com.ludex.backend.user.Role;
import java.util.UUID;

/**
 * The security principal derived from a validated access token — no DB
 * lookup needed per request, the JWT is trusted for the duration of its
 * short lifetime.
 */
public record AuthenticatedUser(UUID id, String email, Role role) {
}
