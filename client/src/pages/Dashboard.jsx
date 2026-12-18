import { useEffect, useMemo, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const emptyForm = { title: "", description: "", priority: "medium", dueDate: "" };

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({ status: "", priority: "", search: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadTasks = async () => {
    try {
      const res = await api.get("/tasks");
      setTasks(res.data);
      setError("");
    } catch {
      setError("Failed to load tasks. The server may be waking up, please retry in a moment.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const stats = useMemo(
    () => ({
      total: tasks.length,
      todo: tasks.filter((t) => t.status === "todo").length,
      progress: tasks.filter((t) => t.status === "in-progress").length,
      done: tasks.filter((t) => t.status === "done").length,
    }),
    [tasks]
  );

  const visible = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return tasks
      .filter((t) => (!filters.status || t.status === filters.status))
      .filter((t) => (!filters.priority || t.priority === filters.priority))
      .filter((t) => (!q || t.title.toLowerCase().includes(q)))
      .sort((a, b) => {
        if ((a.status === "done") !== (b.status === "done")) return a.status === "done" ? 1 : -1;
        const da = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
        const db = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
        return da === db ? 0 : da - db;
      });
  }, [tasks, filters]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, dueDate: form.dueDate || null };
      if (editingId) await api.put(`/tasks/${editingId}`, payload);
      else await api.post("/tasks", payload);
      setForm(emptyForm);
      setEditingId(null);
      await loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (t) => {
    setEditingId(t._id);
    setForm({
      title: t.title,
      description: t.description || "",
      priority: t.priority,
      dueDate: t.dueDate ? t.dueDate.slice(0, 10) : "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const changeStatus = async (task, status) => {
    try {
      await api.put(`/tasks/${task._id}`, { status });
      await loadTasks();
    } catch {
      setError("Could not update the task status");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      await loadTasks();
    } catch {
      setError("Could not delete the task");
    }
  };

  const isOverdue = (t) => t.dueDate && t.status !== "done" && new Date(t.dueDate) < new Date();

  return (
    <>
      <header className="app-header">
        <div className="app-header-inner">
          <div className="brand">
            <span className="logo">✓</span> Task Manager
          </div>
          <div className="user-box">
            <div className="avatar">{user.name?.[0]?.toUpperCase()}</div>
            <span className="user-name">{user.name}</span>
            <button className="ghost small" onClick={logout}>Log out</button>
          </div>
        </div>
      </header>

      <main className="container">
        <div className="page-title">
          <h2>Hi, {user.name?.split(" ")[0]}</h2>
          <p>Here's an overview of your tasks.</p>
        </div>

        {error && <p className="error">{error}</p>}

        <section className="stats">
          <div className="stat total"><div className="stat-label">Total tasks</div><div className="stat-value">{stats.total}</div></div>
          <div className="stat todo"><div className="stat-label">To do</div><div className="stat-value">{stats.todo}</div></div>
          <div className="stat progress"><div className="stat-label">In progress</div><div className="stat-value">{stats.progress}</div></div>
          <div className="stat done"><div className="stat-label">Completed</div><div className="stat-value">{stats.done}</div></div>
        </section>

        <div className="dashboard">
          <form className="panel task-form" onSubmit={handleSubmit}>
            <h3>{editingId ? "Edit task" : "New task"}</h3>
            <label>
              Title
              <input placeholder="What needs to be done?" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </label>
            <label>
              Description
              <textarea placeholder="Add details (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </label>
            <div className="row">
              <label>
                Priority
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>
              <label>
                Due date
                <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
              </label>
            </div>
            <div className="form-actions">
              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update task" : "Add task"}
              </button>
              {editingId && (
                <button type="button" className="ghost" onClick={cancelEdit}>Cancel</button>
              )}
            </div>
          </form>

          <section>
            <div className="toolbar">
              <input placeholder="Search tasks..." value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
              <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
                <option value="">All statuses</option>
                <option value="todo">To do</option>
                <option value="in-progress">In progress</option>
                <option value="done">Done</option>
              </select>
              <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
                <option value="">All priorities</option>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            {loading ? (
              <p className="center">Loading tasks...</p>
            ) : visible.length === 0 ? (
              <div className="empty">
                <strong>{tasks.length === 0 ? "No tasks yet" : "No tasks match your filters"}</strong>
                {tasks.length === 0 ? "Create your first task using the form." : "Try changing or clearing the filters."}
              </div>
            ) : (
              <ul className="task-list">
                {visible.map((t) => (
                  <li key={t._id} className={`task priority-${t.priority} ${t.status === "done" ? "done" : ""}`}>
                    <div className="task-main">
                      <div className="task-title">{t.title}</div>
                      {t.description && <p className="task-desc">{t.description}</p>}
                      <div className="meta">
                        <span className={`badge badge-${t.priority}`}>{t.priority} priority</span>
                        {t.dueDate && (
                          <span className={`chip ${isOverdue(t) ? "chip-overdue" : ""}`}>
                            Due {formatDate(t.dueDate)}{isOverdue(t) && " · Overdue"}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="task-actions">
                      <select className={`status-select status-${t.status}`} value={t.status} onChange={(e) => changeStatus(t, e.target.value)}>
                        <option value="todo">To do</option>
                        <option value="in-progress">In progress</option>
                        <option value="done">Done</option>
                      </select>
                      <div className="action-row">
                        <button className="ghost small" onClick={() => startEdit(t)}>Edit</button>
                        <button className="danger-ghost small" onClick={() => remove(t._id)}>Delete</button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
    </>
  );
}