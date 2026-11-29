package com.example.collabrix.backend.Dto.Milestone;

import com.example.collabrix.backend.Enum.MilestoneAssigneeType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/** Read-only view returned by GET and mutation endpoints. */
@Getter
@Builder
@AllArgsConstructor
public class MilestoneDto {

    private Long id;

    private String title;

    private String description;

    private LocalDate dueDate;

    private boolean completed;

    private Long projectId;

    private Long createdById;

    private String createdByUsername;

    private LocalDateTime createdAt;
    private MilestoneAssigneeType assigneeType;
    private List<Long> assigneeIds;          // the frontend reads these as ids
    private List<AssigneeDto> assignees;     // and these for display names
    private boolean achieved;
    private String status;                   // "ACHIEVED" or "PENDING"
    private LocalDateTime achievedAt;

    public record AssigneeDto(Long id, String username, String fullName) {}

}
