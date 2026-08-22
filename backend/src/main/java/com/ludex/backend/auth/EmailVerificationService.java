package com.ludex.backend.auth;

import com.ludex.backend.email.EmailService;
import com.ludex.backend.user.AppUser;
import com.ludex.backend.user.AppUserRepository;
import com.ludex.backend.user.EmailVerificationCode;
import com.ludex.backend.user.EmailVerificationCodeRepository;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Issues and validates short-lived email verification codes. Codes are 6-digit,
 * single-use, expire quickly, and are stored only as a salted SHA-256 hash.
 * Verification is attempt-limited and validated in constant time.
 */
@Service
public class EmailVerificationService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final EmailVerificationCodeRepository codeRepository;
    private final AppUserRepository appUserRepository;
    private final EmailService emailService;
    private final JwtService jwtService;
    private final long codeTtlMs;
    private final int maxAttempts;

    public EmailVerificationService(
            EmailVerificationCodeRepository codeRepository,
            AppUserRepository appUserRepository,
            EmailService emailService,
            JwtService jwtService,
            @Value("${app.verification.code-ttl-ms}") long codeTtlMs,
            @Value("${app.verification.max-attempts}") int maxAttempts) {
        this.codeRepository = codeRepository;
        this.appUserRepository = appUserRepository;
        this.emailService = emailService;
        this.jwtService = jwtService;
        this.codeTtlMs = codeTtlMs;
        this.maxAttempts = maxAttempts;
    }

    /**
     * Generates a fresh code for the user, invalidating any previous unconsumed
     * one, and emails it. Called on registration and on resend.
     */
    @Transactional
    public void startVerification(AppUser user) {
        codeRepository
                .findFirstByUserIdAndConsumedAtIsNullOrderByCreatedAtDesc(user.getId())
                .ifPresent(previous -> {
                    previous.setConsumedAt(Instant.now());
                    codeRepository.save(previous);
                });

        String code = String.format("%06d", RANDOM.nextInt(1_000_000));
        Instant expiresAt = Instant.now().plusMillis(codeTtlMs);
        codeRepository.save(new EmailVerificationCode(user, hash(user, code), expiresAt));
        emailService.sendVerificationCode(user.getEmail(), code);
    }

    /**
     * Validates a code and, on success, marks the user's email verified. Errors
     * are intentionally uniform so they never reveal whether the email exists,
     * whether a code exists, or why validation failed.
     */
    @Transactional
    public AppUser verify(String email, String code) {
        AppUser user = appUserRepository.findByEmail(email)
                .orElseThrow(() -> new InvalidVerificationCodeException("Invalid or expired verification code"));

        if (user.isEmailVerified()) {
            return user;
        }

        EmailVerificationCode entry = codeRepository
                .findFirstByUserIdAndConsumedAtIsNullOrderByCreatedAtDesc(user.getId())
                .filter(EmailVerificationCode::isUsable)
                .orElseThrow(() -> new InvalidVerificationCodeException("Invalid or expired verification code"));

        if (entry.getAttempts() >= maxAttempts) {
            entry.setConsumedAt(Instant.now());
            codeRepository.save(entry);
            throw new InvalidVerificationCodeException("Invalid or expired verification code");
        }

        if (!constantTimeEquals(entry.getCodeHash(), hash(user, code))) {
            entry.setAttempts(entry.getAttempts() + 1);
            if (entry.getAttempts() >= maxAttempts) {
                entry.setConsumedAt(Instant.now());
            }
            codeRepository.save(entry);
            throw new InvalidVerificationCodeException("Invalid or expired verification code");
        }

        entry.setConsumedAt(Instant.now());
        codeRepository.save(entry);
        user.setEmailVerified(true);
        return appUserRepository.save(user);
    }

    /** Salt the code with the user id so the stored hash resists rainbow tables. */
    private String hash(AppUser user, String code) {
        return jwtService.hashToken(user.getId() + ":" + code);
    }

    private boolean constantTimeEquals(String a, String b) {
        return MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8), b.getBytes(StandardCharsets.UTF_8));
    }
}
