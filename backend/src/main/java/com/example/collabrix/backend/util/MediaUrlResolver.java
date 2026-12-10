package com.example.collabrix.backend.util;

import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

public final class MediaUrlResolver {

    private MediaUrlResolver() {
    }

    public static String resolve(String path) {
        if (path == null || path.isBlank()) {
            return path;
        }

        if (path.startsWith("http://") || path.startsWith("https://")) {
            return path;
        }

        String mediaPath = null;
        if (path.startsWith("/uploads/")) {
            mediaPath = path.replaceFirst("^/uploads/", "/api/media/");
        } else if (path.startsWith("uploads/")) {
            mediaPath = path.replaceFirst("^uploads/", "/api/media/");
        }

        if (mediaPath != null) {
            if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes) {
                return ServletUriComponentsBuilder
                        .fromCurrentContextPath()
                        .path(mediaPath)
                        .toUriString();
            }
            return mediaPath;
        }

        return path;
    }
}
