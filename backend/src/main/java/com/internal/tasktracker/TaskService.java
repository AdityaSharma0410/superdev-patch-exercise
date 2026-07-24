package com.internal.tasktracker;

import com.internal.tasktracker.dto.CreateTaskRequest;
import com.internal.tasktracker.dto.PagedTasksResponse;
import com.internal.tasktracker.dto.TaskStatsResponse;
import com.internal.tasktracker.dto.UpdateTaskRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskService {

    private final TaskRepository taskRepository;

    /** Search with DB-level pagination — no in-memory slice, no artificial delay. */
    public PagedTasksResponse search(
            String query,
            String status,
            String priority,
            String assignee,
            int page,
            int pageSize) {

        int safePage = Math.max(page, 1);
        int safePageSize = Math.min(Math.max(pageSize, 1), 100);

        String term = "%" + (query == null ? "" : query.trim().toLowerCase()) + "%";
        String normalizedStatus = normalizeEnum(status, TaskStatus.class);
        String normalizedPriority = normalizeEnum(priority, TaskPriority.class);
        String normalizedAssignee = blankToNull(assignee);
        String assigneeTerm = normalizedAssignee == null ? "%" : "%" + normalizedAssignee.toLowerCase() + "%";

        log.debug("search q='{}' status={} priority={} assignee={} page={} pageSize={}",
                query, normalizedStatus, normalizedPriority, normalizedAssignee, safePage, safePageSize);

        Page<Task> result = taskRepository.searchTasks(
                term,
                normalizedStatus,
                normalizedPriority,
                normalizedAssignee,
                assigneeTerm,
                PageRequest.of(safePage - 1, safePageSize));

        return new PagedTasksResponse(
                result.getContent(),
                result.getTotalElements(),
                safePage,
                safePageSize);
    }

    public Task getById(Long id) {
        return taskRepository.findById(id)
                .filter(task -> !task.isArchived())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));
    }

    public Task create(CreateTaskRequest request) {
        Task task = new Task();
        task.setTitle(request.title().trim());
        task.setDescription(blankToNull(request.description()));
        task.setStatus(request.status().name());
        task.setPriority(request.priority() == null ? TaskPriority.MEDIUM.name() : request.priority().name());
        task.setAssignee(blankToNull(request.assignee()));
        task.setArchived(false);
        task.setCreatedAt(LocalDateTime.now());
        Task saved = taskRepository.save(task);
        log.info("created task id={} title='{}'", saved.getId(), saved.getTitle());
        return saved;
    }

    public Task update(Long id, UpdateTaskRequest request) {
        Task task = getById(id);
        task.setTitle(request.title().trim());
        task.setDescription(blankToNull(request.description()));
        task.setStatus(request.status().name());
        task.setPriority(request.priority().name());
        task.setAssignee(blankToNull(request.assignee()));
        Task saved = taskRepository.save(task);
        log.info("updated task id={}", saved.getId());
        return saved;
    }

    /** Soft-delete: archived tasks are excluded from search results. */
    public void archive(Long id) {
        Task task = getById(id);
        task.setArchived(true);
        taskRepository.save(task);
        log.info("archived task id={}", id);
    }

    public List<String> listAssignees() {
        return taskRepository.findDistinctAssignees();
    }

    /** Aggregate counts for the dashboard header — single round-trip per metric, all indexed columns. */
    public TaskStatsResponse getStats() {
        return new TaskStatsResponse(
                taskRepository.countActive(),
                taskRepository.countByStatus(TaskStatus.OPEN.name()),
                taskRepository.countByStatus(TaskStatus.IN_PROGRESS.name()),
                taskRepository.countByStatus(TaskStatus.DONE.name()),
                taskRepository.countHighPriority());
    }

    /** Partial update: change status without sending the full task body. */
    public Task updateStatus(Long id, TaskStatus status) {
        Task task = getById(id);
        task.setStatus(status.name());
        Task saved = taskRepository.save(task);
        log.info("status change task id={} -> {}", id, status);
        return saved;
    }

    private static String blankToNull(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }

    /** Parses optional filter enums; rejects unknown values with 400. */
    private static <E extends Enum<E>> String normalizeEnum(String raw, Class<E> enumType) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        try {
            return Enum.valueOf(enumType, raw.trim().toUpperCase()).name();
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid " + enumType.getSimpleName() + ": " + raw);
        }
    }
}
