package com.example.collabrix.backend.Security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.User;

import java.time.Instant;
import java.util.Collection;

// Spring's User plus one extra field. Because it EXTENDS User, existing code that
// expects a User (or just calls auth.getName()) keeps working.
public class AuthUser extends User {

    private final Instant passwordChangedAt;

    public AuthUser(String username,
                    String password,
                    Collection<? extends GrantedAuthority> authorities,
                    Instant passwordChangedAt) {
        super(username, password, authorities);
        this.passwordChangedAt = passwordChangedAt;
    }

    public Instant getPasswordChangedAt() {
        return passwordChangedAt;
    }
}