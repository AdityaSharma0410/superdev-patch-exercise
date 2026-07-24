package com.internal.tasktracker;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    /*
     * FIX: Parentheses around the title/description OR clause so status/priority/assignee
     * filters apply to every row. The original query parsed as:
     *   (archived AND title LIKE) OR (description LIKE AND status = ?)
     * which ignored status when the title matched.
     */
    String SEARCH_FILTER = """
            archived = FALSE
            AND (LOWER(title) LIKE :term OR LOWER(description) LIKE :term)
            AND (:status IS NULL OR status = :status)
            AND (:priority IS NULL OR priority = :priority)
            AND (:assignee IS NULL OR LOWER(assignee) LIKE :assigneeTerm)
            """;

    @Query(value = "SELECT * FROM tasks WHERE " + SEARCH_FILTER + " ORDER BY created_at DESC",
           countQuery = "SELECT COUNT(*) FROM tasks WHERE " + SEARCH_FILTER,
           nativeQuery = true)
    Page<Task> searchTasks(
            @Param("term") String term,
            @Param("status") String status,
            @Param("priority") String priority,
            @Param("assignee") String assignee,
            @Param("assigneeTerm") String assigneeTerm,
            Pageable pageable);

    @Query(value = "SELECT DISTINCT assignee FROM tasks WHERE archived = FALSE AND assignee IS NOT NULL ORDER BY assignee",
           nativeQuery = true)
    List<String> findDistinctAssignees();

    @Query(value = "SELECT COUNT(*) FROM tasks WHERE archived = FALSE", nativeQuery = true)
    long countActive();

    @Query(value = "SELECT COUNT(*) FROM tasks WHERE archived = FALSE AND status = :status", nativeQuery = true)
    long countByStatus(@Param("status") String status);

    @Query(value = "SELECT COUNT(*) FROM tasks WHERE archived = FALSE AND priority = 'HIGH'", nativeQuery = true)
    long countHighPriority();
}
