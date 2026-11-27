package com.example.collabrix.backend.Repository;

import com.example.collabrix.backend.Entity.ProjectMilestone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MilestoneRepository extends JpaRepository<ProjectMilestone, Long> {

    /** All milestones for a project, newest first. */
    List<ProjectMilestone> findByProjectIdOrderByCreatedAtDesc(Long projectId);
}
