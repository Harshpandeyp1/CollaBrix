package com.example.collabrix.backend.Service;

import com.example.collabrix.backend.Repository.PasswordResetTokenRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;

@Slf4j
@Component
public class PasswordResetCleanup {

    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordResetRateLimiter rateLimiter;

    public PasswordResetCleanup(PasswordResetTokenRepository tokenRepository,
                                PasswordResetRateLimiter rateLimiter) {
        this.tokenRepository = tokenRepository;
        this.rateLimiter = rateLimiter;
    }

    // Cron fields: second minute hour day month weekday. This is "03:00:00 every day", in
    // the server's timezone. Scheduled methods take no arguments and return nothing.
    // @Transactional because deleteExpiredBefore is a @Modifying query.
    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void deleteOldTokens() {

        // Keep tokens for a day after they expire (useful if you ever investigate
        // a complaint), then delete them.
        int deleted = tokenRepository.deleteExpiredBefore(Instant.now().minus(Duration.ofDays(1)));

        log.info("Deleted {} old password reset tokens", deleted);
    }

    // fixedDelay = wait 5 minutes AFTER the previous run finishes, so runs never overlap.
    @Scheduled(fixedDelay = 300_000)
    public void purgeRateLimiters() {
        rateLimiter.purgeIdle();
    }
}
