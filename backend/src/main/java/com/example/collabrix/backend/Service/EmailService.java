package com.example.collabrix.backend.Service;

import com.example.collabrix.backend.config.AppMailProperties;

// SimpleMailMessage = a plain-text email: from, to, subject, text.
import org.springframework.mail.SimpleMailMessage;

// JavaMailSender = Spring's object that actually talks to the SMTP server.
import org.springframework.mail.javamail.JavaMailSender;

import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;     // delivers the message
    private final AppMailProperties props;       // holds the "from" address

    // Constructor injection, as always. Spring finds the JavaMailSender it created from
    // your spring.mail.* settings, and the AppMailProperties from app.mail.*.
    public EmailService(JavaMailSender mailSender, AppMailProperties props) {
        this.mailSender = mailSender;
        this.props = props;
    }

    // A deliberately GENERIC method: it knows nothing about passwords or resets.
    // In Step 4 a method like "sendResetLink" will build the text and call this.
    // Keeping "how to send" separate from "what to say" means you can reuse this for
    // other emails later (welcome email, share notification) without changing it.
    public void send(String to, String subject, String body) {

        // Build the message piece by piece.
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(props.from());
        message.setTo(to);
        message.setSubject(subject);
        message.setText(body);

        // Hand it to the SMTP server. If the server is down or rejects it,
        // this throws a MailException (a RuntimeException).
        //
        // We deliberately do NOT catch it here. This class's job is "send or tell me
        // it failed." The CALLER decides what failure means. In Step 4 that decision
        // matters a lot for security: the reset flow must not reveal to the user
        // whether an email was sent.
        mailSender.send(message);
    }
}