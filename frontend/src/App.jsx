import { useEffect, useState } from 'react';

import { apiRequest } from './lib/api.js';

const initialForm = {
  title: '',
  description: '',
  status: 'pending',
  priority: 'medium',
  dueDate: ''
};

const authDefaults = {
  name: '',
  email: '',
  password: ''
};

const statusOptions = [
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' }
];

const priorityOptions = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' }
];

const passwordGuide =
  'Password must be at least 8 characters and include an uppercase letter, lowercase letter, number, and special character.';

const formatValidationError = (error) => {
  if (error.details?.password?.length) {
    return error.details.password[0];
  }

  if (error.details?.email?.length) {
    return error.details.email[0];
  }

  if (error.details?.name?.length) {
    return error.details.name[0];
  }

  if (error.message === 'Validation failed') {
    return passwordGuide;
  }

  return error.message;
};

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState(authDefaults);
  const [taskForm, setTaskForm] = useState(initialForm);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState({ type: '', text: '' });
  const [dashboardMessage, setDashboardMessage] = useState({ type: '', text: '' });

  const showAuthMessage = (type, text) => setAuthMessage({ type, text });
  const showDashboardMessage = (type, text) => setDashboardMessage({ type, text });

  const fetchProfileAndTasks = async (currentToken) => {
    setLoading(true);
    try {
      const [profileResponse, tasksResponse] = await Promise.all([
        apiRequest('/auth/me', { token: currentToken }),
        apiRequest('/tasks', { token: currentToken })
      ]);

      setUser(profileResponse.data);
      setTasks(tasksResponse.data);
    } catch (error) {
      localStorage.removeItem('token');
      setToken('');
      setUser(null);
      setTasks([]);
      showAuthMessage('error', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token);
      fetchProfileAndTasks(token);
    }
  }, [token]);

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const endpoint = authMode === 'register' ? '/auth/register' : '/auth/login';
      const payload =
        authMode === 'register'
          ? authForm
          : { email: authForm.email, password: authForm.password };

      const response = await apiRequest(endpoint, {
        method: 'POST',
        body: payload
      });

      setToken(response.data.token);
      setAuthForm(authDefaults);
      showAuthMessage('success', response.message);
      setDashboardMessage({ type: '', text: '' });
    } catch (error) {
      showAuthMessage(
        'error',
        authMode === 'register' ? formatValidationError(error) : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTaskSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      const endpoint = editingId ? `/tasks/${editingId}` : '/tasks';
      const method = editingId ? 'PATCH' : 'POST';
      const payload = {
        ...taskForm,
        dueDate: taskForm.dueDate ? new Date(taskForm.dueDate).toISOString() : null
      };

      const response = await apiRequest(endpoint, {
        method,
        token,
        body: payload
      });

      await fetchProfileAndTasks(token);
      setTaskForm(initialForm);
      setEditingId('');
      showDashboardMessage('success', response.message);
    } catch (error) {
      showDashboardMessage('error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (task) => {
    setEditingId(task._id);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ''
    });
  };

  const handleDelete = async (taskId) => {
    setLoading(true);
    try {
      const response = await apiRequest(`/tasks/${taskId}`, {
        method: 'DELETE',
        token
      });
      await fetchProfileAndTasks(token);
      showDashboardMessage('success', response.message);
    } catch (error) {
      showDashboardMessage('error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setTasks([]);
    setTaskForm(initialForm);
    setEditingId('');
    setAuthMessage({ type: '', text: '' });
    showDashboardMessage('success', 'Logged out successfully');
  };

  return (
    <div className="page-shell">
      <div className="bg-orb bg-orb-left" />
      <div className="bg-orb bg-orb-right" />
      <main className="layout">
        <section className="hero-card">
          <p className="eyebrow">Backend Developer Intern Assignment</p>
          <h1>Scalable REST API Demo for PrimeTrade</h1>
          <p className="hero-copy">
            JWT authentication, role-aware access, task CRUD, and a clean frontend to prove the API
            works end to end.
          </p>
          <div className="hero-pills">
            <span>Express + MongoDB</span>
            <span>JWT + RBAC</span>
            <span>React + Vite</span>
          </div>
        </section>

        <section className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Authentication</p>
              <h2>{authMode === 'login' ? 'Login' : 'Register'}</h2>
            </div>
            <button
              className="ghost-button"
              type="button"
              onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
            >
              Switch to {authMode === 'login' ? 'register' : 'login'}
            </button>
          </div>

          {authMessage.text && <div className={`alert alert-${authMessage.type}`}>{authMessage.text}</div>}

          <form className="form-grid" onSubmit={handleAuthSubmit}>
            {authMode === 'register' && (
              <label>
                Full name
                <input
                  value={authForm.name}
                  onChange={(event) => setAuthForm({ ...authForm, name: event.target.value })}
                  placeholder="Ayush Sharma"
                  required
                />
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                value={authForm.email}
                onChange={(event) => setAuthForm({ ...authForm, email: event.target.value })}
                placeholder="user@example.com"
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={authForm.password}
                onChange={(event) => setAuthForm({ ...authForm, password: event.target.value })}
                placeholder="Demo@12345"
                required
              />
            </label>
            {authMode === 'register' && <p className="field-help">{passwordGuide}</p>}
            <button className="primary-button" type="submit" disabled={loading}>
              {loading ? 'Please wait...' : authMode === 'login' ? 'Login' : 'Create account'}
            </button>
          </form>
        </section>

        <section className="panel panel-wide">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Protected Dashboard</p>
              <h2>{user ? `Welcome, ${user.name}` : 'Login to load your dashboard'}</h2>
            </div>
            {user && (
              <button className="ghost-button" type="button" onClick={handleLogout}>
                Logout
              </button>
            )}
          </div>

          {dashboardMessage.text && <div className={`alert alert-${dashboardMessage.type}`}>{dashboardMessage.text}</div>}

          {user && (
            <div className="user-meta">
              <span>Role: {user.role}</span>
              <span>Email: {user.email}</span>
              <span>Total tasks: {tasks.length}</span>
            </div>
          )}

          <div className="dashboard-grid">
            <form className="panel nested-panel" onSubmit={handleTaskSubmit}>
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Tasks</p>
                  <h3>{editingId ? 'Update task' : 'Create task'}</h3>
                </div>
              </div>
              <label>
                Title
                <input
                  value={taskForm.title}
                  onChange={(event) => setTaskForm({ ...taskForm, title: event.target.value })}
                  placeholder="Prepare API docs"
                  required
                  disabled={!user}
                />
              </label>
              <label>
                Description
                <textarea
                  rows="4"
                  value={taskForm.description}
                  onChange={(event) =>
                    setTaskForm({ ...taskForm, description: event.target.value })
                  }
                  placeholder="Describe the task..."
                  disabled={!user}
                />
              </label>
              <label>
                Status
                <div className="choice-grid">
                  {statusOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`choice-chip choice-chip-status ${taskForm.status === option.value ? 'is-active' : ''}`}
                      onClick={() => setTaskForm({ ...taskForm, status: option.value })}
                      disabled={!user}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </label>
              <label>
                Priority
                <div className="choice-grid choice-grid-priority">
                  {priorityOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      className={`choice-chip choice-chip-priority ${taskForm.priority === option.value ? 'is-active' : ''}`}
                      onClick={() => setTaskForm({ ...taskForm, priority: option.value })}
                      disabled={!user}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </label>
              <label>
                Due date
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(event) => setTaskForm({ ...taskForm, dueDate: event.target.value })}
                  disabled={!user}
                />
              </label>
              <div className="button-row">
                <button className="primary-button" type="submit" disabled={!user || loading}>
                  {editingId ? 'Save changes' : 'Create task'}
                </button>
                {editingId && (
                  <button
                    className="ghost-button"
                    type="button"
                    onClick={() => {
                      setEditingId('');
                      setTaskForm(initialForm);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>

            <div className="panel nested-panel">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Task List</p>
                  <h3>{loading ? 'Loading...' : `${tasks.length} tasks`}</h3>
                </div>
              </div>

              <div className="task-list">
                {tasks.map((task) => (
                  <article className="task-card" key={task._id}>
                    <div className="task-topline">
                      <h4>{task.title}</h4>
                      <span className={`badge badge-${task.status}`}>{task.status}</span>
                    </div>
                    <p>{task.description || 'No description provided.'}</p>
                    <div className="task-meta">
                      <span>Priority: {task.priority}</span>
                      <span>Owner: {task.owner?.name || user?.name}</span>
                      <span>
                        Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}
                      </span>
                    </div>
                    <div className="button-row">
                      <button className="ghost-button" type="button" onClick={() => handleEdit(task)}>
                        Edit
                      </button>
                      <button
                        className="danger-button"
                        type="button"
                        onClick={() => handleDelete(task._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
                {!tasks.length && <p className="empty-state">No tasks yet. Create your first one.</p>}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
