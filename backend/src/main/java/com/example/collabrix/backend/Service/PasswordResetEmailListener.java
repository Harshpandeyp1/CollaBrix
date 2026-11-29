package com.example.collabrix.backend.Service;

import com.example.collabrix.backend.config.PasswordResetProperties;
import com.example.collabrix.backend.Events.PasswordResetRequested;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Slf4j
@Component
public class PasswordResetEmailListener {

    private final EmailService emailService;
    private final PasswordResetProperties props;

    public PasswordResetEmailListener(EmailService emailService, PasswordResetProperties props) {
        this.emailService = emailService;
        this.props = props;
    }

    // @TransactionalEventListener(AFTER_COMMIT): run only AFTER the transaction that
    //   published the event committed. If it rolled back, this never runs.
    //   (It only fires when the publisher is inside a transaction. requestReset is.)
    // @Async("mailExecutor"): run on the mail pool, so the HTTP response doesn't wait.
    @Async("mailExecutor")
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onResetRequested(PasswordResetRequested event) {

        try {
            String base = props.frontendUrl().replaceAll("/+$", "");
            String link = base + "/reset-password?token=" + event.rawToken();

            String body = "Hi " + event.username() + ",\n\n"
                    + "We received a request to reset the password for your Collabrix account.\n"
                    + "Open this link within " + props.tokenTtlMinutes() + " minutes to choose a new password:\n\n"
                    + link + "\n\n"
                    + "If you did not ask for this, ignore this email. Your password stays the same.";

            emailService.send(event.email(), "Reset your Collabrix password", body);

        } catch (Exception e) {
            // On a background thread nobody can receive an exception, so it would
            // vanish silently. We catch EVERYTHING and log it (user id only, never the link).
            log.error("Could not send password reset email for user {}", event.userId(), e);
        }
    }
}