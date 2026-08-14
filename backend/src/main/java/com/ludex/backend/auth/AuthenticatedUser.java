package com.ludex.backend.auth;

import java.util.Set;
import java.util.UUID;

/**
 * The security principal derived from a validated access token — no DB
 * lookup needed per request, the JWT is trusted for the duration of its
 * short lifetime. Permissions are embedded in the token at issuance, so a
 * role/permission change only takes effect once the user gets a fresh token.
 */
public record AuthenticatedUser(UUID id, String email, String role, Set<String> permissions) {
}
