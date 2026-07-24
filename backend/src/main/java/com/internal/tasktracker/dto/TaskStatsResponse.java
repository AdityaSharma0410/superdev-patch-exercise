package com.internal.tasktracker.dto;

/** Dashboard summary counts for active (non-archived) tasks. */
public record TaskStatsResponse(
        long total,
        long open,
        long inProgress,
        long done,
        long highPriority
) {}
