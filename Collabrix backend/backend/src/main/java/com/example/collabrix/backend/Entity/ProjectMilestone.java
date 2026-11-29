package com.example.collabrix.backend.Entity;

import com.example.collabrix.backend.Enum.MilestoneAssigneeType;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "project_milestones")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectMilestone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 2000)
    private String description;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Builder.Default
    @Column(nullable = false)
    private boolean completed = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by", nullable = false)
    private UserEntity createdBy;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Null for milestones created before assignees were introduced.
    @Enumerated(EnumType.STRING)
    @Column(name = "assignee_type")
    private MilestoneAssigneeType assigneeType;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "milestone_assignees",
            joinColumns = @JoinColumn(name = "milestone_id"),
            inverseJoinColumns = @JoinColumn(name = "user_id"))
    @Builder.Default
    private Set<UserEntity> assignees = new HashSet<>();

    @Column(name = "achieved_at")
    private LocalDateTime achievedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "achieved_by")
    private UserEntity achievedBy;

    // Null until the owner has been warned about this overdue milestone.
    @Column(name = "overdue_notified_at")
    private LocalDateTime overdueNotifiedAt;

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
    }
}
