package com.example.collabrix.backend.Service;

import com.example.collabrix.backend.config.PasswordResetProperties;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.time.Duration;
import java.util.Locale;

@Component
public class PasswordResetRateLimiter {

    // THREE separate buckets. If the two endpoints shared one, a burst on one would
    // block the other.
    private final SlidingWindowLimiter forgotByIp;
    private final SlidingWindowLimiter resetByIp;
    private final SlidingWindowLimiter forgotByEmail;

    public PasswordResetRateLimiter(PasswordResetProperties props) {
        Duration window = Duration.ofMinutes(props.rateWindowMinutes());
        this.forgotByIp = new SlidingWindowLimiter(props.maxRequestsPerIp(), window);
        this.resetByIp = new SlidingWindowLimiter(props.maxRequestsPerIp(), window);
        this.forgotByEmail = new SlidingWindowLimiter(props.maxRequestsPerEmail(), window);
    }

    // IP limits are VISIBLE (429): an IP address tells an attacker nothing about accounts.
    public void checkForgotIp(String ip) {
        if (!forgotByIp.tryAcquire(ip)) throw tooMany();
    }

    public void checkResetIp(String ip) {
        if (!resetByIp.tryAcquire(ip)) throw tooMany();
    }

    // The email limit is SILENT: it returns a boolean, and the service answers
    // as usual either way. toLowerCase so "A@x.com" and "a@x.com" share one counter.
    public boolean allowEmail(String email) {
        return forgotByEmail.tryAcquire(email.toLowerCase(Locale.ROOT));
    }

    public void purgeIdle() {
        forgotByIp.purgeIdle();
        resetByIp.purgeIdle();
        forgotByEmail.purgeIdle();
    }

    private ResponseStatusException tooMany() {
        return new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                "Too many attempts. Please try again later.");
    }
}