package com.example.collabrix.backend.Entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * A project milestone — a named checkpoint with an optional due date.
 * Milestones belong to a project; only project members can read them,
 * only the owner can create/update/delete them.
 */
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

    /** Optional target date for this milestone. */
    @Column(name = "due_date")
    private LocalDate dueDate;

    /**
     * True once the owner marks the milestone done.
     * @Builder.Default ensures the builder honours this initialiser;
     * without it, Lombok's builder silently leaves the field at the
     * JVM default (false for boolean) but does NOT guarantee it matches
     * the field initialiser — causing issues if the column is NOT NULL.
     */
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

    @PrePersist
    public void prePersist() {
        createdAt = LocalDateTime.now();
    }
}
