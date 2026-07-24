-- H2-compatible task search query
-- Used by the Spring Data repository layer
--
-- Parameters:
--   :term          — search term wrapped in wildcards, e.g. '%api%'
--   :status        — status filter or NULL for all statuses
--   :priority      — priority filter or NULL for all priorities
--   :assignee      — assignee filter or NULL for all assignees
--   :assigneeTerm   — lowercased assignee wrapped in wildcards when filtering

SELECT *
FROM tasks
WHERE archived = FALSE
  AND (LOWER(title) LIKE :term OR LOWER(description) LIKE :term)
  AND (:status IS NULL OR status = :status)
  AND (:priority IS NULL OR priority = :priority)
  AND (:assignee IS NULL OR LOWER(assignee) LIKE :assigneeTerm)
ORDER BY created_at DESC;
