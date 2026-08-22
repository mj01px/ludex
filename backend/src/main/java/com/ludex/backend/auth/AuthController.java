package com.ludex.backend.auth;

import com.ludex.backend.auth.dto.AuthResponseDto;
import com.ludex.backend.auth.dto.LoginRequest;
import com.ludex.backend.auth.dto.RefreshRequest;
import com.ludex.backend.auth.dto.RegisterRequest;
import com.ludex.backend.auth.dto.RegistrationResultDto;
import com.ludex.backend.auth.dto.ResendCodeRequest;
import com.ludex.backend.auth.dto.UserDto;
import com.ludex.backend.auth.dto.VerifyEmailRequest;
import com.ludex.backend.common.web.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ApiResponse<RegistrationResultDto> register(@Valid @RequestBody RegisterRequest request) {
        authService.register(request.email(), request.password(), request.displayName());
        return ApiResponse.of(RegistrationResultDto.verificationRequired(request.email()));
    }

    @PostMapping("/verify-email")
    public ApiResponse<AuthResponseDto> verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {
        return ApiResponse.of(authService.verifyEmail(request.email(), request.code()));
    }

    @PostMapping("/resend-code")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public ResponseEntity<Void> resendCode(@Valid @RequestBody ResendCodeRequest request) {
        authService.resendCode(request.email());
        return ResponseEntity.accepted().build();
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponseDto> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.of(authService.login(request.email(), request.password()));
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResponseDto> refresh(@Valid @RequestBody RefreshRequest request) {
        return ApiResponse.of(authService.refresh(request.refreshToken()));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@Valid @RequestBody RefreshRequest request) {
        authService.logout(request.refreshToken());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ApiResponse<UserDto> me(@AuthenticationPrincipal AuthenticatedUser principal) {
        return ApiResponse.of(authService.getCurrentUser(principal.id()));
    }
}
