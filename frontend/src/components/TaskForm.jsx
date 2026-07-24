import { useEffect, useState } from 'react';
import RippleSurface from './RippleSurface';

const EMPTY = {
  title: '',
  description: '',
  status: 'OPEN',
  priority: 'MEDIUM',
  assignee: '',
};

export default function TaskForm({ task, onSubmit, onCancel, onSuccess }) {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (task) {
      setExpanded(true);
      setForm({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'OPEN',
        priority: task.priority || 'MEDIUM',
        assignee: task.assignee || '',
      });
    } else {
      setForm(EMPTY);
      setExpanded(false);
    }
    setError(null);
  }, [task]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Title is required');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim() || null,
        status: form.status,
        priority: form.priority,
        assignee: form.assignee.trim() || null,
      });
      if (!task) {
        setForm(EMPTY);
        setExpanded(false);
      }
      onSuccess?.(task ? 'Task updated' : 'Task created');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setExpanded(false);
    setForm(EMPTY);
    setError(null);
    onCancel?.();
  };

  return (
    <section className={`task-form card ${task ? 'editing' : ''} ${expanded ? 'expanded' : 'collapsed'}`}>
      {!task && (
        <RippleSurface
          as="button"
          type="button"
          className="form-toggle"
          onClick={() => setExpanded((open) => !open)}
          aria-expanded={expanded}
        >
          <span>{expanded ? '−' : '+'}</span>
          {expanded ? 'Hide create form' : 'New task'}
        </RippleSurface>
      )}

      <div className={`form-panel ${expanded || task ? 'visible' : ''}`}>
        <form onSubmit={handleSubmit}>
          <h2>{task ? `Edit task #${task.id}` : 'Create task'}</h2>
          {error && <p className="form-error">{error}</p>}
          <div className="form-grid">
            <label>
              Title *
              <input type="text" value={form.title} onChange={handleChange('title')} maxLength={255} required />
            </label>
            <label>
              Assignee
              <input type="text" value={form.assignee} onChange={handleChange('assignee')} maxLength={100} />
            </label>
            <label>
              Status
              <select value={form.status} onChange={handleChange('status')}>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="DONE">Done</option>
              </select>
            </label>
            <label>
              Priority
              <select value={form.priority} onChange={handleChange('priority')}>
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </label>
            <label className="full-width">
              Description
              <textarea value={form.description} onChange={handleChange('description')} rows={2} maxLength={1000} />
            </label>
          </div>
          <div className="form-actions">
            <RippleSurface as="button" type="submit" className="btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Saving…' : task ? 'Update task' : 'Create task'}
            </RippleSurface>
            {(task || expanded) && (
              <RippleSurface as="button" type="button" className="btn-secondary btn-block" onClick={handleCancel}>
                Cancel
              </RippleSurface>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}
