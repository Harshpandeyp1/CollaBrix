package com.example.collabrix.backend.Dto.Task;

import com.example.collabrix.backend.Enum.TaskPriority;
import com.example.collabrix.backend.Enum.TaskStatus;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDate;

@Getter
@Setter
public class UpdateTaskDto {

    private String title;

    private String description;

    private TaskStatus status;

    private TaskPriority priority;

    private Long assignedTo;

    /** Set to a date to add/change the deadline; set to null to clear it. */
    private LocalDate dueDate;
}
