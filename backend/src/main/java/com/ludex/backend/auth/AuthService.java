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
    private final EmailVerificationService emailVerificationService;

    public AuthService(
            AppUserRepository appUserRepository,
            RefreshTokenRepository refreshTokenRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            EmailVerificationService emailVerificationService) {
        this.appUserRepository = appUserRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.emailVerificationService = emailVerificationService;
    }

    /**
     * Creates an unverified account and emails a verification code. No tokens
     * are issued until the email is confirmed via {@link #verifyEmail}.
     */
    @Transactional
    public void register(String email, String password, String displayName) {
        var existing = appUserRepository.findByEmail(email);
        if (existing.isPresent()) {
            AppUser user = existing.get();
            // Only a fully verified account is a real conflict. If the previous
            // attempt left an unverified account (e.g. the user never entered the
            // code), treat re-registration as idempotent: reissue a fresh code and
            // let them continue to the verification step instead of erroring.
            if (user.isEmailVerified()) {
                throw new EmailAlreadyInUseException("Email already registered: " + email);
            }
            emailVerificationService.startVerification(user);
            return;
        }
        Role defaultRole = roleRepository.findByName(DEFAULT_ROLE_NAME)
                .orElseThrow(() -> new IllegalStateException("Default role not seeded: " + DEFAULT_ROLE_NAME));
        AppUser user = new AppUser(email, passwordEncoder.encode(password), displayName, defaultRole);
        user = appUserRepository.save(user);
        emailVerificationService.startVerification(user);
    }

    /**
     * Signing in with correct credentials on an unverified account reissues the
     * verification code before refusing the login, so a user whose previous code
     * expired isn't stranded with no way forward.
     *
     * <p>{@code noRollbackFor} is what makes that work: the new code is written
     * inside this transaction, and without it the exception below would roll the
     * insert back while the email had already gone out — handing the user a code
     * that no longer exists in the database.
     */
    @RateLimiter(name = "login")
    @Transactional(noRollbackFor = EmailNotVerifiedException.class)
    public AuthResponseDto login(String email, String password) {
        AppUser user = appUserRepository.findByEmail(email)
                .filter(u -> passwordEncoder.matches(password, u.getPasswordHash()))
                .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));
        if (!user.isEmailVerified()) {
            emailVerificationService.startVerification(user);
            throw new EmailNotVerifiedException("Email not verified");
        }
        return issueTokens(user);
    }

    /** Confirms a verification code and logs the user in. */
    @RateLimiter(name = "verifyEmail")
    @Transactional
    public AuthResponseDto verifyEmail(String email, String code) {
        AppUser user = emailVerificationService.verify(email, code);
        return issueTokens(user);
    }

    /**
     * Re-sends a verification code. Always succeeds from the caller's point of
     * view (no signal about whether the email exists or is already verified),
     * to avoid account enumeration.
     */
    @RateLimiter(name = "resendCode")
    @Transactional
    public void resendCode(String email) {
        appUserRepository.findByEmail(email)
                .filter(user -> !user.isEmailVerified())
                .ifPresent(emailVerificationService::startVerification);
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
        return new UserDto(
                user.getId(),
                user.getEmail(),
                user.getDisplayName(),
                user.getRole().getName(),
                permissions,
                user.isEmailVerified());
    }
}
