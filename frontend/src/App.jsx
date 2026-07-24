import { useEffect, useState } from 'react';
import SearchBar from './components/SearchBar';
import StatusFilter from './components/StatusFilter';
import PriorityFilter from './components/PriorityFilter';
import AssigneeFilter from './components/AssigneeFilter';
import TaskTable from './components/TaskTable';
import TaskForm from './components/TaskForm';
import TaskStats from './components/TaskStats';
import ConfirmModal from './components/ConfirmModal';
import ToastContainer, { useToast } from './components/Toast';
import RippleSurface from './components/RippleSurface';
import { useTasks } from './hooks/useTasks';
import {
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  fetchAssignees,
  fetchStats,
} from './api';

const PAGE_SIZE = 10;

export default function App() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [assignee, setAssignee] = useState('');
  const [page, setPage] = useState(1);
  const [assignees, setAssignees] = useState([]);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [editingTask, setEditingTask] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const { toasts, show, dismiss } = useToast();

  const { tasks, total, loading, error, reload } = useTasks(
    query,
    status,
    priority,
    assignee,
    page,
    PAGE_SIZE
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  useEffect(() => {
    setPage(1);
  }, [query, status, priority, assignee]);

  const loadAssignees = () => {
    fetchAssignees()
      .then(setAssignees)
      .catch(() => setAssignees([]));
  };

  const loadStats = () => {
    setStatsLoading(true);
    fetchStats()
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setStatsLoading(false));
  };

  useEffect(() => {
    loadAssignees();
    loadStats();
  }, []);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const refreshAll = () => {
    loadAssignees();
    loadStats();
    reload();
  };

  const handleCreate = async (payload) => {
    await createTask(payload);
    refreshAll();
  };

  const handleUpdate = async (payload) => {
    await updateTask(editingTask.id, payload);
    setEditingTask(null);
    refreshAll();
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteTask(pendingDelete.id);
      if (editingTask?.id === pendingDelete.id) setEditingTask(null);
      show(`Archived "${pendingDelete.title}"`);
      refreshAll();
    } catch (err) {
      show(err.message, 'error');
    } finally {
      setPendingDelete(null);
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    if (task.status === newStatus) return;
    try {
      await updateTaskStatus(task.id, newStatus);
      show(`Task #${task.id} marked ${newStatus.replace('_', ' ').toLowerCase()}`);
      refreshAll();
    } catch (err) {
      show(err.message, 'error');
    }
  };

  const clearFilters = () => {
    setQuery('');
    setStatus('');
    setPriority('');
    setAssignee('');
  };

  const hasFilters = query || status || priority || assignee;

  return (
    <div className="app-shell">
      <ToastContainer toasts={toasts} onDismiss={dismiss} />

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Archive task?"
        message={pendingDelete ? `"${pendingDelete.title}" will be hidden from the list.` : ''}
        confirmLabel="Archive"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />

      <div className="app">
        <header className="app-header">
          <div>
            <h1>Task Tracker</h1>
            <p className="subtitle">Internal task management</p>
          </div>
          {hasFilters && (
            <RippleSurface as="button" type="button" className="btn-secondary clear-filters" onClick={clearFilters}>
              Clear filters
            </RippleSurface>
          )}
        </header>

        <TaskStats stats={stats} loading={statsLoading} />

        <TaskForm
          task={editingTask}
          onSubmit={editingTask ? handleUpdate : handleCreate}
          onCancel={() => setEditingTask(null)}
          onSuccess={show}
        />

        <div className="controls card">
          <SearchBar value={query} onChange={setQuery} />
          <StatusFilter value={status} onChange={setStatus} />
          <PriorityFilter value={priority} onChange={setPriority} />
          <AssigneeFilter value={assignee} onChange={setAssignee} assignees={assignees} />
        </div>

        <TaskTable
          tasks={tasks}
          loading={loading}
          error={error}
          onEdit={setEditingTask}
          onDelete={setPendingDelete}
          onStatusChange={handleStatusChange}
        />

        {totalPages > 1 && (
          <div className="pagination">
            <RippleSurface as="button" className="btn-secondary btn-block" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              Previous
            </RippleSurface>
            <span className="pagination-label">
              Page {page} of {totalPages} ({total} tasks)
            </span>
            <RippleSurface as="button" className="btn-secondary btn-block" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
              Next
            </RippleSurface>
          </div>
        )}
      </div>
    </div>
  );
}
