package com.example.collabrix.backend.Service;

import com.example.collabrix.backend.Repository.MilestoneRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;

@Slf4j
@Component
public class MilestoneOverdueJob {

    private final MilestoneRepository milestoneRepository;
    private final MilestoneOverdueService overdueService;
    private final ZoneId zone;

    public MilestoneOverdueJob(MilestoneRepository milestoneRepository,
                               MilestoneOverdueService overdueService,
                               @Value("${app.milestones.zone:Asia/Kolkata}") String zone) {
        this.milestoneRepository = milestoneRepository;
        this.overdueService = overdueService;
        this.zone = ZoneId.of(zone);   // a typo fails at STARTUP, loudly, not at midnight
    }

    // Cron: second minute hour day month weekday -> minute 5 of every hour.
    // The zone makes "today" mean the same day your users mean.
    @Scheduled(cron = "0 5 * * * *", zone = "${app.milestones.zone:Asia/Kolkata}")
    public void notifyOverdueMilestones() {

        LocalDate today = LocalDate.now(zone);

        List<Long> ids = milestoneRepository.findOverdueUnnotifiedIds(today);
        int notified = 0;

        for (Long id : ids) {
            try {
                if (overdueService.notifyIfOverdue(id, today)) {
                    notified++;
                }
            } catch (Exception e) {
                // One bad milestone must not stop the rest.
                log.error("Overdue notice failed for milestone {}", id, e);
            }
        }

        if (!ids.isEmpty()) {
            log.info("Overdue milestones: {} found, {} owners notified", ids.size(), notified);
        }
    }
}