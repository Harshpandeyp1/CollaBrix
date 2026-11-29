package com.example.collabrix.backend.Dto.Milestone;

import com.example.collabrix.backend.Enum.MilestoneAssigneeType;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

/** Request body for PUT /api/playground/milestones/{milestoneId}
 *  All fields are optional — only non-null values are applied. */
@Getter
@Setter
public class UpdateMilestoneDto {

    private String title;

    private String description;

    /** Pass a date to set/change the deadline; pass null to clear it. */
    private LocalDate dueDate;

    /** Pass true to mark done, false to reopen. */
    private Boolean completed;

    private MilestoneAssigneeType assigneeType;
    private List<Long> assigneeIds;
}
