package com.ludex.backend.auth;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "jwt")
public record JwtProperties(String secret, String issuer, long accessTokenTtlMs, long refreshTokenTtlMs) {
}
