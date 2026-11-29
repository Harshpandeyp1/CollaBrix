package com.example.collabrix.backend.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

// Package-private: only the milestone services use it.
final class MilestoneMessages {

    private MilestoneMessages() {}

    // notifications.message holds 255 characters. A long title must not break the insert.
    private static final int MAX_TITLE = 80;
    private static final DateTimeFormatter DATE =
            DateTimeFormatter.ofPattern("d MMM yyyy", Locale.ENGLISH);

    static String achieved(String who, String title) {
        return who + " marked the milestone \"" + shorten(title) + "\" as achieved.";
    }

    static String overdue(String title, LocalDate dueDate) {
        return "The milestone \"" + shorten(title) + "\" was due on "
                + DATE.format(dueDate) + " and is not achieved yet.";
    }

    private static String shorten(String text) {
        if (text == null) return "";
        return text.length() <= MAX_TITLE ? text : text.substring(0, MAX_TITLE - 1) + "…";
    }
}