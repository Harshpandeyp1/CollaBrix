package com.example.collabrix.backend.Events;

// What happened: "a reset was requested and its token is saved".
// Carries what the email needs, including the RAW token (it only exists in memory here).
public record PasswordResetRequested(Long userId, String email, String username, String rawToken) {

    // Hide the token if this object is ever printed or logged.
    @Override
    public String toString() {
        return "PasswordResetRequested[userId=" + userId + ", rawToken=***]";
    }
}