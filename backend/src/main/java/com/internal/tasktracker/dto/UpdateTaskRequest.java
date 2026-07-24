package com.internal.tasktracker.dto;

import com.internal.tasktracker.TaskPriority;
import com.internal.tasktracker.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** Payload for PUT /api/tasks/{id}. */
public record UpdateTaskRequest(
        @NotBlank(message = "title is required")
        @Size(max = 255)
        String title,

        @Size(max = 1000)
        String description,

        @NotNull(message = "status is required")
        TaskStatus status,

        @NotNull(message = "priority is required")
        TaskPriority priority,

        @Size(max = 100)
        String assignee
) {}
