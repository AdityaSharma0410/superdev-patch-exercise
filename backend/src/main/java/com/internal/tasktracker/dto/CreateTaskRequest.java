package com.internal.tasktracker.dto;

import com.internal.tasktracker.TaskPriority;
import com.internal.tasktracker.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Payload for POST /api/tasks — validated before persistence. */
public record CreateTaskRequest(
        @NotBlank(message = "title is required")
        @Size(max = 255, message = "title must be at most 255 characters")
        String title,

        @Size(max = 1000, message = "description must be at most 1000 characters")
        String description,

        @NotNull(message = "status is required")
        TaskStatus status,

        TaskPriority priority,

        @Size(max = 100, message = "assignee must be at most 100 characters")
        String assignee
) {}
