const API_BASE = '/api';

function buildTaskParams({ query = '', status = '', priority = '', assignee = '', page = 1, pageSize = 10 }) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (status) params.set('status', status);
  if (priority) params.set('priority', priority);
  if (assignee) params.set('assignee', assignee);
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));
  return params;
}

async function parseResponse(response) {
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    const message = body.fields
      ? Object.values(body.fields).join(', ')
      : body.error || `Request failed: ${response.status}`;
    throw new Error(message);
  }
  return response.json();
}

export async function fetchTasks(filters) {
  const params = buildTaskParams(filters);
  const response = await fetch(`${API_BASE}/tasks?${params.toString()}`);
  return parseResponse(response);
}

export async function fetchAssignees() {
  const response = await fetch(`${API_BASE}/tasks/assignees`);
  return parseResponse(response);
}

export async function fetchStats() {
  const response = await fetch(`${API_BASE}/tasks/stats`);
  return parseResponse(response);
}

export async function createTask(task) {
  const response = await fetch(`${API_BASE}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  });
  return parseResponse(response);
}

export async function updateTask(id, task) {
  const response = await fetch(`${API_BASE}/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(task),
  });
  return parseResponse(response);
}

export async function updateTaskStatus(id, status) {
  const response = await fetch(`${API_BASE}/tasks/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  return parseResponse(response);
}

export async function deleteTask(id) {
  const response = await fetch(`${API_BASE}/tasks/${id}`, { method: 'DELETE' });
  return parseResponse(response);
}
