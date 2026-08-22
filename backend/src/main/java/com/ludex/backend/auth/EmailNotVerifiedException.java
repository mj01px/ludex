package com.ludex.backend.auth;

/**
 * Raised when a user with valid credentials tries to log in before confirming
 * their email. The frontend uses the {@code EMAIL_NOT_VERIFIED} error code to
 * route the user to the verification step.
 */
public class EmailNotVerifiedException extends RuntimeException {

    public EmailNotVerifiedException(String message) {
        super(message);
    }
}
