package com.example.collabrix.backend.Dto.Milestone;

import com.example.collabrix.backend.Enum.MilestoneAssigneeType;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

/** Request body for POST /api/playground/{projectId}/milestones */
@Getter
@Setter
public class CreateMilestoneDto {

    @NotBlank
    private String title;

    private String description;

    private LocalDate dueDate;

    private MilestoneAssigneeType assigneeType;
    private List<Long> assigneeIds;
}
