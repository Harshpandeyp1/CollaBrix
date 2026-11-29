package com.example.collabrix.backend.Service;

import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.HexFormat;   // needs Java 17 or newer (Spring Boot 3 requires it anyway)

// A helper with no database and no business rules, so @Component (not @Service).
@Component
public class ResetTokenHelper {

    // How many random bytes. 32 bytes = 256 bits of randomness.
    // A constant, so the number lives in one place.
    private static final int TOKEN_BYTES = 32;

    // ONE SecureRandom for the whole app, created once.
    // SecureRandom is thread-safe, so many requests can share it, and creating one is
    // comparatively slow, so we do not build a new one per call.
    private final SecureRandom secureRandom = new SecureRandom();

    // A pair of values returned together.
    //   raw  = the secret for the EMAIL
    //   hash = the value for the DATABASE
    // Returning both from ONE method prevents a classic mistake: generating a token
    // and then saving the raw value by accident. Callers get a clearly named hash.
    // A record nested here is just a tiny data holder; from outside you write
    // ResetTokenHelper.NewToken.
    public record NewToken(String raw, String hash) {}

    // Creates a brand-new secret token and its hash.
    public NewToken newToken() {

        // An empty array of 32 bytes, which SecureRandom then fills with random values.
        byte[] bytes = new byte[TOKEN_BYTES];
        secureRandom.nextBytes(bytes);

        // Turn raw bytes into text that is safe to put in a URL.
        //   getUrlEncoder()  = the URL-safe alphabet (uses - and _ instead of + and /)
        //   withoutPadding() = drop the trailing "=" characters, which are also awkward in URLs
        // 32 bytes become exactly 43 characters.
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        return new NewToken(raw, hash(raw));
    }

    // Turns a raw token into the value we store and search for.
    // Public, because Step 4 calls it again when the user comes back with their token:
    // we hash what they send and look that hash up.
    public String hash(String rawToken) {

        // Fail loudly on empty input. A null or blank token reaching this point is a bug
        // in the caller, and hashing "" would quietly give a valid-looking value.
        if (rawToken == null || rawToken.isBlank()) {
            throw new IllegalArgumentException("Token must not be empty");
        }

        try {
            // A MessageDigest does the hashing. It is NOT thread-safe (it keeps internal
            // state while it works), so we get a fresh one on every call instead of
            // sharing one in a field.
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            // Strings must become bytes before hashing. We name the charset explicitly,
            // because the "default" charset can differ between computers, and the same
            // token would then hash to different values on different servers.
            byte[] hashed = digest.digest(rawToken.getBytes(StandardCharsets.UTF_8));

            // Bytes to a readable hex string: 32 bytes -> 64 characters.
            return HexFormat.of().formatHex(hashed);

        } catch (NoSuchAlgorithmException e) {
            // Every Java installation must support SHA-256, so this can't happen in
            // practice. It is a "checked" exception, so Java forces us to handle it.
            // We turn it into an unchecked one, so every caller isn't forced to
            // write a try/catch for something impossible.
            throw new IllegalStateException("SHA-256 is not available", e);
        }
    }
}