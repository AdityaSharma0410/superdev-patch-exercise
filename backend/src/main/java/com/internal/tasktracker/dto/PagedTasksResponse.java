package com.internal.tasktracker.dto;

import com.internal.tasktracker.Task;

import java.util.List;

/** Stable JSON shape for paginated task search results. */
public record PagedTasksResponse(
        List<Task> items,
        long total,
        int page,
        int pageSize
) {}
