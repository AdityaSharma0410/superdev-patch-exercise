import { useCallback, useEffect, useState } from 'react';
import { fetchTasks } from '../api';
import { useDebounce } from './useDebounce';

export function useTasks(query, status, priority, assignee, page, pageSize) {
  const debouncedQuery = useDebounce(query, 300);
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const reload = useCallback(() => setRefreshKey((k) => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchTasks({ query: debouncedQuery, status, priority, assignee, page, pageSize })
      .then((data) => {
        if (cancelled) return;
        setTasks(data.items);
        setTotal(data.total);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.message);
        setTasks([]);
        setTotal(0);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, status, priority, assignee, page, pageSize, refreshKey]);

  return { tasks, total, loading, error, reload };
}
