package com.example.collabrix.backend.config;

import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.concurrent.ThreadPoolTaskExecutor;

@Slf4j
@Configuration
@EnableAsync        // makes @Async work
@EnableScheduling   // makes @Scheduled work (used in 6c)
public class BackgroundTasksConfig {

    // A SMALL, BOUNDED pool for email. Without one, Spring's default can create a new
    // thread per call, and a flood of requests would create a flood of threads.
    // Return type is ThreadPoolTaskExecutor (not Executor) so Spring starts it properly.
    @Bean("mailExecutor")
    public ThreadPoolTaskExecutor mailExecutor() {
        ThreadPoolTaskExecutor executor = new ThreadPoolTaskExecutor();
        executor.setCorePoolSize(2);       // always 2 workers
        executor.setMaxPoolSize(4);        // up to 4, only when the queue is full
        executor.setQueueCapacity(100);    // up to 100 emails waiting
        executor.setThreadNamePrefix("mail-");

        // If everything is full, DROP the email and log it, instead of throwing. An exception
        // here would make the response differ from normal, which is the leak we are closing.
        executor.setRejectedExecutionHandler((task, pool) ->
                log.warn("Mail queue is full, dropping a message"));

        return executor;
    }
}