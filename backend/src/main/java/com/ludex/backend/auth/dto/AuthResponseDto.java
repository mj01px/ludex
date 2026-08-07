package com.ludex.backend.auth.dto;

public record AuthResponseDto(String accessToken, String refreshToken, long expiresInMs, UserDto user) {
}
