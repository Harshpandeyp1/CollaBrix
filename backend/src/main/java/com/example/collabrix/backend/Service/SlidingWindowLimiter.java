package com.example.collabrix.backend.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

// "At most `max` hits per `window`, counted separately for each key."
// A plain class so we can create several with different settings (per IP, per email).
public class SlidingWindowLimiter {

    private final int max;
    private final Duration window;
    private final Map<String, Deque<Instant>> hits = new ConcurrentHashMap<>();

    public SlidingWindowLimiter(int max, Duration window) {
        this.max = max;
        this.window = window;
    }

    // Returns true if allowed (and records the hit), false if over the limit.
    public boolean tryAcquire(String key) {

        Instant now = Instant.now();
        boolean[] allowed = {false};   // an array, because a lambda can't assign a plain local

        // compute() runs this function ATOMICALLY for this key: no other thread can touch
        // the same key's entry while it runs. That replaces the synchronized block.
        // Keep the function short and never touch the map from inside it.
        hits.compute(key, (k, times) -> {

            if (times == null) {
                times = new ArrayDeque<>();
            }

            prune(times, now);

            if (times.size() < max) {
                times.addLast(now);
                allowed[0] = true;
            }

            return times;
        });

        return allowed[0];
    }

    // Forget keys with no recent hits, so a flood of unique keys cannot fill memory forever.
    // Returning null from computeIfPresent REMOVES the key.
    public void purgeIdle() {

        Instant now = Instant.now();

        for (String key : hits.keySet()) {
            hits.computeIfPresent(key, (k, times) -> {
                prune(times, now);
                return times.isEmpty() ? null : times;
            });
        }
    }

    private void prune(Deque<Instant> times, Instant now) {
        Instant cutoff = now.minus(window);
        while (!times.isEmpty() && times.peekFirst().isBefore(cutoff)) {
            times.pollFirst();
        }
    }
}