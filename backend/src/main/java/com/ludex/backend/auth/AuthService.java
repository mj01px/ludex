package com.ludex.backend.auth;

import com.ludex.backend.access.Permission;
import com.ludex.backend.access.Role;
import com.ludex.backend.access.RoleRepository;
import com.ludex.backend.auth.dto.AuthResponseDto;
import com.ludex.backend.auth.dto.UserDto;
import com.ludex.backend.user.AppUser;
import com.ludex.backend.user.AppUserRepository;
import com.ludex.backend.user.RefreshToken;
import com.ludex.backend.user.RefreshTokenRepository;
import io.github.resilience4j.ratelimiter.annotation.RateLimiter;
import jakarta.persistence.EntityNotFoundException;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private static final String DEFAULT_ROLE_NAME = "USER";

    private final AppUserRepository appUserRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            AppUserRepository appUserRepository,
            RefreshTokenRepository refreshTokenRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.appUserRepository = appUserRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponseDto register(String email, String password, String displayName) {
        if (appUserRepository.findByEmail(email).isPresent()) {
            throw new EmailAlreadyInUseException("Email already registered: " + email);
        }
        Role defaultRole = roleRepository.findByName(DEFAULT_ROLE_NAME)
                .orElseThrow(() -> new IllegalStateException("Default role not seeded: " + DEFAULT_ROLE_NAME));
        AppUser user = new AppUser(email, passwordEncoder.encode(password), displayName, defaultRole);
        user = appUserRepository.save(user);
        return issueTokens(user);
    }

    @RateLimiter(name = "login")
    @Transactional
    public AuthResponseDto login(String email, String password) {
        AppUser user = appUserRepository.findByEmail(email)
                .filter(u -> passwordEncoder.matches(password, u.getPasswordHash()))
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));
        return issueTokens(user);
    }

    @Transactional
    public AuthResponseDto refresh(String rawRefreshToken) {
        RefreshToken existing = refreshTokenRepository.findByTokenHash(jwtService.hashToken(rawRefreshToken))
                .filter(RefreshToken::isValid)
                .orElseThrow(() -> new InvalidRefreshTokenException("Invalid or expired refresh token"));

        existing.setRevokedAt(Instant.now());
        refreshTokenRepository.save(existing);
        return issueTokens(existing.getUser());
    }

    @Transactional
    public void logout(String rawRefreshToken) {
        refreshTokenRepository.findByTokenHash(jwtService.hashToken(rawRefreshToken)).ifPresent(token -> {
            token.setRevokedAt(Instant.now());
            refreshTokenRepository.save(token);
        });
    }

    public UserDto getCurrentUser(UUID userId) {
        return toUserDto(appUserRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found")));
    }

    private AuthResponseDto issueTokens(AppUser user) {
        String accessToken = jwtService.issueAccessToken(user);
        String rawRefreshToken = jwtService.generateOpaqueToken();
        Instant expiresAt = Instant.now().plusMillis(jwtService.refreshTokenTtlMs());

        refreshTokenRepository.save(new RefreshToken(user, jwtService.hashToken(rawRefreshToken), expiresAt));

        return new AuthResponseDto(accessToken, rawRefreshToken, jwtService.accessTokenTtlMs(), toUserDto(user));
    }

    private UserDto toUserDto(AppUser user) {
        List<String> permissions = user.getRole().getPermissions().stream().map(Permission::getKey).toList();
        return new UserDto(user.getId(), user.getEmail(), user.getDisplayName(), user.getRole().getName(), permissions);
    }
}
