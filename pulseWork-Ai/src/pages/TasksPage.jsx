import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { api } from "../lib/api.js";
import { EmptyState, ErrorNotice, Loading } from "../components/Feedback.jsx";

const STATUSES = ["To Do", "In Progress", "Done"];
const PRIORITIES = ["Low", "Medium", "High"];
const today = () => new Date().toLocaleDateString("en-CA");
const prettyDate = (date) => date ? new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—";
const statusClass = (status) => status === "Done" ? "status-done" : status === "In Progress" ? "status-progress" : "status-todo";
const identifier = (task) => task._id || task.id;

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All tasks");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try { setTasks(await api.tasks()); } catch (failure) { setError(failure.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  const visible = useMemo(() => tasks.filter((task) => (filter === "All tasks" || task.status === filter)
    && task.title.toLowerCase().includes(query.toLowerCase())), [tasks, filter, query]);

  async function removeTask(task) {
    if (!window.confirm(`Delete “${task.title}”? This cannot be undone.`)) return;
    try {
      await api.deleteTask(identifier(task));
      setTasks((items) => items.filter((item) => identifier(item) !== identifier(task)));
      setNotice("Task deleted.");
      setError("");
    } catch (failure) { setError(failure.message); }
  }

  async function changeStatus(task, status) {
    try {
      const updated = await api.updateTask(identifier(task), { status });
      setTasks((items) => items.map((item) => identifier(item) === identifier(task) ? updated : item));
      setError("");
    } catch (failure) { setError(failure.message); }
  }

  if (loading) return <Loading label="Loading tasks" />;
  return <div className="page-stack">
    <section className="page-heading-row"><div><span className="eyebrow">KEEP THE MOMENTUM</span><h2 className="page-title">Tasks</h2><p className="page-subtitle">Plan the work, keep it moving, and see what’s done.</p></div><Link to="/tasks/new" className="button button-primary"><Plus size={17} /> New task</Link></section>
    <ErrorNotice error={error} onRetry={load} />
    {notice && <div className="notice notice-success" role="status">{notice}<button className="notice-dismiss" onClick={() => setNotice("")}>Dismiss</button></div>}
    <section className="panel list-panel">
      <div className="list-toolbar">
        <div className="filter-tabs" role="group" aria-label="Filter tasks by status">{["All tasks", ...STATUSES].map((item) => <button key={item} className={filter === item ? "selected" : ""} onClick={() => setFilter(item)}>{item}<span className="tab-count">{item === "All tasks" ? tasks.length : tasks.filter((task) => task.status === item).length}</span></button>)}</div>
        <label className="search-field"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Find a task" aria-label="Search tasks" /></label>
      </div>
      {visible.length ? <>
        <div className="table-scroll"><table className="data-table task-table">
          <thead><tr><th>Task</th><th>Status</th><th>Priority</th><th>Due date</th><th>Assigned to</th><th><span className="sr-only">Actions</span></th></tr></thead>
          <tbody>{visible.map((task) => <tr key={identifier(task)}>
            <td><Link className="table-main-link" to={`/tasks/${identifier(task)}/edit`}>{task.title}</Link><span className="table-subtext">{task.description}</span></td>
            <td><label className="sr-only" htmlFor={`status-${identifier(task)}`}>Status for {task.title}</label><select className={`status-select ${statusClass(task.status)}`} id={`status-${identifier(task)}`} value={task.status} onChange={(event) => changeStatus(task, event.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></td>
            <td><span className={`priority-mark priority-${task.priority?.toLowerCase()}`}>{task.priority}</span></td>
            <td className={task.status !== "Done" && task.dueDate < today() ? "overdue-date" : ""}>{prettyDate(task.dueDate)}</td>
            <td>{task.assignedTo || "Unassigned"}</td>
            <td><div className="table-actions"><Link to={`/tasks/${identifier(task)}/edit`} className="icon-button" title="Edit task" aria-label={`Edit ${task.title}`}><Edit3 size={16} /></Link><button className="icon-button danger-icon" onClick={() => removeTask(task)} title="Delete task" aria-label={`Delete ${task.title}`}><Trash2 size={16} /></button></div></td>
          </tr>)}</tbody>
        </table></div>
        <div className="table-footnote">Showing {visible.length} of {tasks.length} {tasks.length === 1 ? "task" : "tasks"}</div>
      </> : <EmptyState title={tasks.length ? "No tasks match this view" : "Your task list is ready"} action={!tasks.length && <Link className="button button-primary" to="/tasks/new"><Plus size={16} /> Create a task</Link>}>{tasks.length ? "Try another status or search term." : "Create a task to give the team a clear next step."}</EmptyState>}
    </section>
  </div>;
}

export function TaskEditorPage() {
  const { taskId } = useParams();
  const isNew = taskId === "new";
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", assignedTo: "", priority: "Medium", status: "To Do", dueDate: today() });
  const [loading, setLoading] = useState(!isNew);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    Promise.all([api.employees(), isNew ? Promise.resolve(null) : api.tasks()])
      .then(([people, tasks]) => {
        setEmployees(people);
        if (!isNew) {
          const task = tasks.find((item) => identifier(item) === taskId);
          if (!task) throw new Error("Task not found");
          setForm({ title: task.title, description: task.description, assignedTo: task.assignedTo, priority: task.priority, status: task.status, dueDate: task.dueDate });
        }
      })
      .catch((failure) => setError(failure.message))
      .finally(() => setLoading(false));
  }, [taskId, isNew]);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const payload = { ...form, title: form.title.trim(), description: form.description.trim() };
      if (payload.title.length < 3) throw new Error("Title must be at least 3 characters");
      if (payload.description.length < 10 || payload.description.length > 500) throw new Error("Description must be between 10 and 500 characters");
      if (!payload.assignedTo) throw new Error("Please select an employee");
      if (payload.dueDate < today()) throw new Error("Due date cannot be in the past");
      if (isNew) await api.createTask(payload);
      else await api.updateTask(taskId, payload);
      navigate("/tasks");
    } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }

  if (loading) return <Loading label="Loading task" />;
  return <div className="page-stack narrow-page">
    <Link to="/tasks" className="back-link"><ArrowLeft size={16} /> Back to tasks</Link>
    <section className="page-heading-row compact-heading"><div><span className="eyebrow">{isNew ? "MAKE IT ACTIONABLE" : "TASK DETAILS"}</span><h2 className="page-title">{isNew ? "Create a task" : "Edit task"}</h2><p className="page-subtitle">Give the task enough context for a clear handoff.</p></div></section>
    <form className="panel editor-form" onSubmit={submit}>
      <ErrorNotice error={error} />
      <label className="field"><span>Task title</span><input required minLength="3" maxLength="160" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="What needs to get done?" /></label>
      <label className="field"><span>Description <small>10–500 characters</small></span><textarea rows="5" minLength="10" maxLength="500" required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Add enough detail to help someone get started." /></label>
      <div className="form-grid-three">
        <label className="field"><span>Status</span><select value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></label>
        <label className="field"><span>Priority</span><select value={form.priority} onChange={(event) => setForm({ ...form, priority: event.target.value })}>{PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}</select></label>
        <label className="field"><span>Due date</span><input type="date" min={today()} required value={form.dueDate} onChange={(event) => setForm({ ...form, dueDate: event.target.value })} /></label>
      </div>
      <label className="field"><span>Assigned employee</span><select required value={form.assignedTo} onChange={(event) => setForm({ ...form, assignedTo: event.target.value })}>
        <option value="">Select an employee</option>{employees.map((employee) => <option key={employee._id} value={employee._id}>{employee.name} · {employee.title}</option>)}
      </select><small className="field-hint">The API accepts an employee ID as `assignedTo`. It does not expose active or linked-account fields.</small></label>
      {!employees.length && <div className="notice notice-info">There are no employee profiles to assign. Ask an administrator to add one.</div>}
      <div className="form-actions"><Link to="/tasks" className="button button-quiet">Cancel</Link><button disabled={busy || !employees.length} className="button button-primary">{busy ? "Saving…" : isNew ? "Create task" : "Save changes"} <ArrowRight size={16} /></button></div>
    </form>
  </div>;
}
