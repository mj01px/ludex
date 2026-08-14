package com.ludex.backend.auth;

import com.ludex.backend.access.Permission;
import com.ludex.backend.user.AppUser;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.Date;
import java.util.HexFormat;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import javax.crypto.SecretKey;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private final JwtProperties properties;
    private final SecretKey signingKey;

    public JwtService(JwtProperties properties) {
        this.properties = properties;
        this.signingKey = Keys.hmacShaKeyFor(Base64.getDecoder().decode(properties.secret()));
    }

    public String issueAccessToken(AppUser user) {
        Date now = new Date();
        Date expiry = new Date(now.getTime() + properties.accessTokenTtlMs());

        List<String> permissionKeys = user.getRole().getPermissions().stream().map(Permission::getKey).toList();

        return Jwts.builder()
                .subject(user.getId().toString())
                .issuer(properties.issuer())
                .issuedAt(now)
                .expiration(expiry)
                .claim("email", user.getEmail())
                .claim("role", user.getRole().getName())
                .claim("permissions", permissionKeys)
                .signWith(signingKey)
                .compact();
    }

    /**
     * Throws {@link io.jsonwebtoken.JwtException} (or a subclass, e.g.
     * {@link io.jsonwebtoken.ExpiredJwtException}) for any invalid, tampered,
     * or expired token — callers treat that as "no valid token provided".
     */
    public AuthenticatedUser parseAccessToken(String token) {
        Claims claims = Jwts.parser()
                .verifyWith(signingKey)
                .requireIssuer(properties.issuer())
                .build()
                .parseSignedClaims(token)
                .getPayload();

        @SuppressWarnings("unchecked")
        List<String> permissions = claims.get("permissions", List.class);

        return new AuthenticatedUser(
                UUID.fromString(claims.getSubject()),
                claims.get("email", String.class),
                claims.get("role", String.class),
                permissions == null ? Set.of() : Set.copyOf(permissions));
    }

    public long accessTokenTtlMs() {
        return properties.accessTokenTtlMs();
    }

    public long refreshTokenTtlMs() {
        return properties.refreshTokenTtlMs();
    }

    public String generateOpaqueToken() {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    public String hashToken(String rawToken) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(rawToken.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 not available", e);
        }
    }
}
