package com.ludex.backend.auth.dto;

/**
 * Returned from registration. The account exists but is unverified; the client
 * must collect the emailed code and call {@code /auth/verify-email}.
 */
public record RegistrationResultDto(String status, String email) {

    public static RegistrationResultDto verificationRequired(String email) {
        return new RegistrationResultDto("VERIFICATION_REQUIRED", email);
    }
}
