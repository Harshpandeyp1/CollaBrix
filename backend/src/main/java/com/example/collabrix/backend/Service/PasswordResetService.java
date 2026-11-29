package com.example.collabrix.backend.Service;

import com.example.collabrix.backend.config.PasswordResetProperties;
import com.example.collabrix.backend.Entity.PasswordResetToken;
import com.example.collabrix.backend.Entity.UserEntity;
import com.example.collabrix.backend.Events.PasswordResetRequested;
import com.example.collabrix.backend.Repository.PasswordResetTokenRepository;
import com.example.collabrix.backend.Repository.UserRepo;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;

@Slf4j
@Service
public class PasswordResetService {

    private static final int MIN_PASSWORD_LENGTH = 8;
    private static final int MAX_PASSWORD_LENGTH = 72;
    private static final int MAX_EMAIL_LENGTH = 254;   // NEW: the longest valid email address

    private final UserRepo userRepo;
    private final PasswordResetTokenRepository tokenRepository;
    private final ResetTokenHelper tokenHelper;
    private final PasswordEncoder passwordEncoder;
    private final PasswordResetProperties props;
    private final PasswordResetRateLimiter rateLimiter;     // NEW
    private final ApplicationEventPublisher events;         // CHANGED: replaces EmailService

    public PasswordResetService(UserRepo userRepo,
                                PasswordResetTokenRepository tokenRepository,
                                ResetTokenHelper tokenHelper,
                                PasswordEncoder passwordEncoder,
                                PasswordResetProperties props,
                                PasswordResetRateLimiter rateLimiter,
                                ApplicationEventPublisher events) {
        this.userRepo = userRepo;
        this.tokenRepository = tokenRepository;
        this.tokenHelper = tokenHelper;
        this.passwordEncoder = passwordEncoder;
        this.props = props;
        this.rateLimiter = rateLimiter;
        this.events = events;
    }

    @Transactional
    public void requestReset(String email) {

        String cleaned = email == null ? "" : email.trim();

        if (cleaned.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter your email.");
        }

        // NEW: a huge "email" would become a huge key in the limiter's memory.
        if (cleaned.length() > MAX_EMAIL_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter a valid email.");
        }

        // NEW: the per-email limit runs BEFORE we look the user up, so it counts known and
        // unknown emails alike. Over the limit: return quietly, exactly like
        // "no such user". Nothing about the response changes.
        if (!rateLimiter.allowEmail(cleaned)) {
            log.info("Password reset throttled for an email");
            return;
        }

        Optional<UserEntity> found = userRepo.findByEmail(cleaned);

        if (found.isEmpty()) {
            log.info("Password reset requested for an unknown email");
            return;
        }

        UserEntity user = found.get();
        Instant now = Instant.now();

        tokenRepository.invalidateAllForUser(user.getId(), now);

        ResetTokenHelper.NewToken token = tokenHelper.newToken();
        Instant expiresAt = now.plus(Duration.ofMinutes(props.tokenTtlMinutes()));

        tokenRepository.save(new PasswordResetToken(user.getId(), token.hash(), expiresAt));

        // CHANGED: no email is sent here. We announce that a reset was requested.
        // The listener sends the email AFTER this transaction commits, on another thread.
        events.publishEvent(new PasswordResetRequested(
                user.getId(), user.getEmail(), user.getUsername(), token.raw()));
    }

    @Transactional
    public void resetPassword(String rawToken, String newPassword) {

        validatePassword(newPassword);

        if (rawToken == null || rawToken.isBlank()) {
            throw invalidLink();
        }

        Instant now = Instant.now();
        String hash = tokenHelper.hash(rawToken.trim());

        PasswordResetToken token = tokenRepository.findByTokenHash(hash)
                .orElseThrow(PasswordResetService::invalidLink);

        if (!token.isUsable(now)) {
            throw invalidLink();
        }

        int claimed = tokenRepository.markUsedIfValid(hash, now);

        if (claimed == 0) {
            throw invalidLink();
        }

        UserEntity user = userRepo.findById(token.getUserId())
                .orElseThrow(PasswordResetService::invalidLink);

        user.setPassword(passwordEncoder.encode(newPassword));

        // NEW: remember WHEN the password changed. The JWT filter (6d) rejects any login
        // token issued before this moment.
        user.setPasswordChangedAt(now);

        userRepo.save(user);

        tokenRepository.invalidateAllForUser(user.getId(), now);
    }

    private void validatePassword(String password) {

        if (password == null || password.length() < MIN_PASSWORD_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Password must be at least " + MIN_PASSWORD_LENGTH + " characters.");
        }

        if (password.length() > MAX_PASSWORD_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Password must be at most " + MAX_PASSWORD_LENGTH + " characters.");
        }
    }

    private static ResponseStatusException invalidLink() {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "This reset link is invalid or has expired.");
    }
}