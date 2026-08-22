package com.ludex.backend.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Email @Size(max = 255) String email,
        @NotBlank
                @Size(min = 8, max = 128)
                @Pattern(
                        regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).+$",
                        message =
                                "Password must contain at least one lowercase letter, one uppercase"
                                        + " letter, one number and one symbol")
                String password,
        @NotBlank @Size(max = 100) String displayName) {
}
