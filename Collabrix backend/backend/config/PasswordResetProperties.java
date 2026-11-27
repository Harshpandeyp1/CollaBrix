package com.example.collabrix.backend.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

@ConfigurationProperties(prefix = "app.password-reset")
public record PasswordResetProperties(
        @DefaultValue("30") long tokenTtlMinutes,
        @DefaultValue("http://localhost:5173") String frontendUrl,
        @DefaultValue("3") int maxRequestsPerEmail,
        @DefaultValue("20") int maxRequestsPerIp,
        @DefaultValue("15") long rateWindowMinutes
) {}