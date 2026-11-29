package com.example.collabrix.backend.Repository;

import com.example.collabrix.backend.Entity.ProjectMilestone;
import com.example.collabrix.backend.Entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public interface MilestoneRepository extends JpaRepository<ProjectMilestone, Long> {

    /** All milestones for a project, newest first. */
    List<ProjectMilestone> findByProjectIdOrderByCreatedAtDesc(Long projectId);

    // Is this user one of the assignees? Spring builds the join from the name:
    // "Assignees_Id" means "go into assignees, then its id".
    boolean existsByIdAndAssignees_Id(Long milestoneId, Long userId);

    // THE CLAIM (same idea as the reset token). Marks it achieved ONLY IF it was not
    // already achieved, and returns how many rows changed:
    //   1 = we are the one who achieved it  -> send the notification
    //   0 = someone else already did        -> send nothing
    // Two group members clicking at the same instant: the database lets exactly one win.
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            update ProjectMilestone m
               set m.completed = true, m.achievedAt = :now, m.achievedBy = :user
             where m.id = :id and m.completed = false
            """)
    int claimAchieved(@Param("id") Long id,
                      @Param("user") UserEntity user,
                      @Param("now") LocalDateTime now);

    // IDs only: the job needs a list to loop over, not whole entities.
    @Query("""
            select m.id from ProjectMilestone m
             where m.completed = false
               and m.dueDate < :today
               and m.overdueNotifiedAt is null
            """)
    List<Long> findOverdueUnnotifiedIds(@Param("today") LocalDate today);

    // The claim for the overdue notice. The WHERE repeats every condition on purpose:
    // if it was achieved, or the date was moved, between the list and this call, we
    // must not warn.
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("""
            update ProjectMilestone m
               set m.overdueNotifiedAt = :now
             where m.id = :id
               and m.completed = false
               and m.dueDate < :today
               and m.overdueNotifiedAt is null
            """)
    int claimOverdueNotice(@Param("id") Long id,
                           @Param("today") LocalDate today,
                           @Param("now") LocalDateTime now);
}
