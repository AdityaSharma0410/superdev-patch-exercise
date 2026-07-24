import RippleSurface from './RippleSurface';

function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  return (
    <RippleSurface as="article" className="task-card card">
      <div className="task-card-head">
        <span className="task-card-id">#{task.id}</span>
        <span className={`priority-badge ${task.priority?.toLowerCase()}`}>{task.priority}</span>
      </div>
      <h3 className="task-title">{task.title}</h3>
      {task.description && <p className="task-desc">{task.description}</p>}
      <div className="task-card-meta">
        <label className="task-card-label">
          Status
          <select
            className={`status-select status-${task.status.toLowerCase()}`}
            value={task.status}
            onChange={(e) => onStatusChange(task, e.target.value)}
            aria-label={`Status for task ${task.id}`}
          >
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="DONE">Done</option>
          </select>
        </label>
        <div className="task-card-assignee">
          <span className="task-card-label">Assignee</span>
          <span>{task.assignee || '\u2014'}</span>
        </div>
      </div>
      <div className="task-card-actions">
        <RippleSurface as="button" type="button" className="btn-secondary btn-block" onClick={() => onEdit(task)}>
          Edit
        </RippleSurface>
        <RippleSurface as="button" type="button" className="btn-danger-outline btn-block" onClick={() => onDelete(task)}>
          Delete
        </RippleSurface>
      </div>
    </RippleSurface>
  );
}

function TaskRow({ task, onEdit, onDelete, onStatusChange }) {
  return (
    <tr className="task-row">
      <td>{task.id}</td>
      <td>
        <div className="task-title">{task.title}</div>
        {task.description && <div className="task-desc">{task.description}</div>}
      </td>
      <td>
        <select
          className={`status-select status-${task.status.toLowerCase()}`}
          value={task.status}
          onChange={(e) => onStatusChange(task, e.target.value)}
          aria-label={`Status for task ${task.id}`}
        >
          <option value="OPEN">Open</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="DONE">Done</option>
        </select>
      </td>
      <td>
        <span className={`priority-badge ${task.priority?.toLowerCase()}`}>{task.priority}</span>
      </td>
      <td>{task.assignee || '\u2014'}</td>
      <td className="actions-cell">
        <button type="button" className="btn-link" onClick={() => onEdit(task)}>
          Edit
        </button>
        <button type="button" className="btn-link danger" onClick={() => onDelete(task)}>
          Delete
        </button>
      </td>
    </tr>
  );
}

export default function TaskTable({ tasks, loading, error, onEdit, onDelete, onStatusChange }) {
  if (loading) {
    return (
      <>
        <div className="task-table-wrap card view-desktop">
          <div className="table-skeleton" aria-hidden="true">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton-row" />
            ))}
          </div>
        </div>
        <div className="task-card-grid view-mobile" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="task-card skeleton-card" />
          ))}
        </div>
      </>
    );
  }

  if (error) {
    return <div className="state-message error card">Error: {error}</div>;
  }

  if (!tasks || tasks.length === 0) {
    return <div className="state-message card">No tasks found. Try adjusting filters or create a new task.</div>;
  }

  const shared = { onEdit, onDelete, onStatusChange };

  return (
    <>
      <div className="task-table-wrap card view-desktop">
        <table className="task-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Assignee</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} {...shared} />
            ))}
          </tbody>
        </table>
      </div>

      <div className="task-card-grid view-mobile">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} {...shared} />
        ))}
      </div>
    </>
  );
}
