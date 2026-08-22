package com.ludex.backend.email;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * App-level mail settings. When {@code enabled} is false (the dev default) no
 * real email is sent — the verification code is logged instead.
 */
@ConfigurationProperties(prefix = "app.mail")
public record AppMailProperties(boolean enabled, String from, String fromName) {
}
