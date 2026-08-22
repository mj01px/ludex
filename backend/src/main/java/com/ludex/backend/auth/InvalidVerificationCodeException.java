package com.ludex.backend.auth;

/**
 * Raised when an email verification code is wrong, expired, already used, or
 * has exceeded the allowed number of attempts. The message is intentionally
 * generic so it never reveals which of those conditions occurred.
 */
public class InvalidVerificationCodeException extends RuntimeException {

    public InvalidVerificationCodeException(String message) {
        super(message);
    }
}
