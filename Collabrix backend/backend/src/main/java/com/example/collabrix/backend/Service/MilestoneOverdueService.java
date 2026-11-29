package com.example.collabrix.backend.Service;

import com.example.collabrix.backend.Entity.ProjectMilestone;
import com.example.collabrix.backend.Enum.NotificationType;
import com.example.collabrix.backend.Repository.MilestoneRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

// Its own class, not a method inside the job, because of how @Transactional works:
// Spring wraps a bean in a proxy, and a method called on "this" skips the proxy,
// so the transaction would silently NOT start. Called from another bean, it does.
@Service
@RequiredArgsConstructor
public class MilestoneOverdueService {

    private final MilestoneRepository milestoneRepository;
    private final NotificationService notificationService;

    // ONE milestone per transaction: if one fails, the others are unaffected,
    // and its claim rolls back so the next run retries it.
    @Transactional
    public boolean notifyIfOverdue(Long milestoneId, LocalDate today) {

        // Claim first. 0 = achieved, edited, or already warned since the list was made.
        if (milestoneRepository.claimOverdueNotice(milestoneId, today, LocalDateTime.now()) == 0) {
            return false;
        }

        ProjectMilestone m = milestoneRepository.findById(milestoneId)
                .orElseThrow(() -> new IllegalStateException("Milestone vanished: " + milestoneId));

        // The owner is told even if they are also an assignee (see decisions).
        long ownerId = m.getProject().getUser().getId();

        notificationService.createNotification(
                ownerId,
                NotificationType.MILESTONE_OVERDUE,
                MilestoneMessages.overdue(m.getTitle(), m.getDueDate()),
                m.getProject().getId());

        return true;
    }
}