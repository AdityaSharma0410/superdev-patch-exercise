package com.internal.tasktracker.dto;

import com.internal.tasktracker.TaskStatus;
import jakarta.validation.constraints.NotNull;

/** Quick status-only update for kanban-style workflows. */
public record StatusUpdateRequest(
        @NotNull(message = "status is required")
        TaskStatus status
) {}
