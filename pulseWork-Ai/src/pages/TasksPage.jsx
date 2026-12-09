import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { api } from "../lib/api.js";
import { getTaskEditorSchema, TASK_PRIORITIES, TASK_STATUSES } from "../lib/schemas.js";
import { EmptyState, ErrorNotice, Loading } from "../components/Feedback.jsx";
import { useAuth } from "../context/useAuth.js";
import { useRealtimeEvent } from "../context/useRealtime.js";

const STATUSES = TASK_STATUSES;
const PRIORITIES = TASK_PRIORITIES;
const today = () => new Date().toLocaleDateString("en-CA");
const dateOnly = (date) => date ? String(date).slice(0, 10) : "";
const prettyDate = (date) => date ? new Date(`${dateOnly(date)}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—";
const statusClass = (status) => status === "Completed" ? "status-done" : status === "In Progress" ? "status-progress" : "status-todo";
const identifier = (task) => task._id || task.id;

export default function TasksPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All tasks");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");
  const debounceRef = useRef(null);
  const mountedRef = useRef(true);

  async function load() {
    setLoading(true);
    setError("");
    try { setTasks(await api.tasks()); } catch (failure) { setError(failure.message); } finally { setLoading(false); }
  }
  useEffect(() => {
    mountedRef.current = true;
    load();
    return () => {
      mountedRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const scheduleRefresh = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      api.tasks()
        .then((items) => {
          if (!mountedRef.current) return;
          setTasks(items);
          setError("");
        })
        .catch((failure) => {
          if (mountedRef.current) setError(failure.message);
        });
    }, 300);
  }, []);

  useRealtimeEvent("task:created", scheduleRefresh);
  useRealtimeEvent("task:updated", scheduleRefresh);
  useRealtimeEvent("task:deleted", scheduleRefresh);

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
    <section className="page-heading-row"><div><span className="eyebrow">KEEP THE MOMENTUM</span><h2 className="page-title">Tasks</h2><p className="page-subtitle">Plan the work, keep it moving, and see what’s done.</p></div>{isAdmin && <Link to="/tasks/new" className="button button-primary"><Plus size={17} /> New task</Link>}</section>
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
            <td>{(isAdmin || String(task.createdBy?._id || task.createdBy) === String(user?.id))
              ? <Link className="table-main-link" to={`/tasks/${identifier(task)}/edit`}>{task.title}</Link>
              : <span className="table-main-link">{task.title}</span>}<span className="table-subtext">{task.description}</span></td>
            <td>{(() => {
              const ownerId = task.createdBy?._id || task.createdBy;
              const assigneeUserId = task.assignedEmployee?.user?._id || task.assignedEmployee?.user;
              const canChangeStatus = isAdmin || String(ownerId) === String(user?.id) || (assigneeUserId && String(assigneeUserId) === String(user?.id));
              return canChangeStatus
                ? <><label className="sr-only" htmlFor={`status-${identifier(task)}`}>Status for {task.title}</label><select className={`status-select ${statusClass(task.status)}`} id={`status-${identifier(task)}`} value={task.status} onChange={(event) => changeStatus(task, event.target.value)}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select></>
                : <span className={`status-pill ${statusClass(task.status)}`}>{task.status}</span>;
            })()}</td>
            <td><span className={`priority-mark priority-${task.priority?.toLowerCase()}`}>{task.priority}</span></td>
            <td className={task.status !== "Completed" && dateOnly(task.dueDate) < today() ? "overdue-date" : ""}>{prettyDate(task.dueDate)}</td>
            <td>{task.assignedEmployee?.name || "Unassigned"}</td>
            <td>{(isAdmin || String(task.createdBy?._id || task.createdBy) === String(user?.id))
              ? <div className="table-actions"><Link to={`/tasks/${identifier(task)}/edit`} className="icon-button" title="Edit task" aria-label={`Edit ${task.title}`}><Edit3 size={16} /></Link><button className="icon-button danger-icon" onClick={() => removeTask(task)} title="Delete task" aria-label={`Delete ${task.title}`}><Trash2 size={16} /></button></div>
              : null}</td>
          </tr>)}</tbody>
        </table></div>
        <div className="table-footnote">Showing {visible.length} of {tasks.length} {tasks.length === 1 ? "task" : "tasks"}</div>
      </> : <EmptyState title={tasks.length ? "No tasks match this view" : isAdmin ? "Your task list is ready" : "No tasks assigned yet"} action={!tasks.length && isAdmin && <Link className="button button-primary" to="/tasks/new"><Plus size={16} /> Create a task</Link>}>{tasks.length ? "Try another status or search term." : isAdmin ? "Create a task to give the team a clear next step." : "Tasks assigned to you or your teams will appear here."}</EmptyState>}
    </section>
  </div>;
}

export function TaskEditorPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const { taskId } = useParams();
  const isNew = !taskId;
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [teams, setTeams] = useState([]);
  const [assignedEmployeeName, setAssignedEmployeeName] = useState("");
  const [canManage, setCanManage] = useState(true);
  const [loading, setLoading] = useState(!isNew || isAdmin);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const schema = useMemo(
    () => getTaskEditorSchema({ isNew, canManage, minDueDate: isNew ? today() : undefined }),
    [isNew, canManage],
  );
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { title: "", description: "", assignedEmployee: "", team: "", priority: "Medium", status: "Pending", dueDate: today() },
  });

  useEffect(() => {
    Promise.all([
      isAdmin ? api.employees() : Promise.resolve([]),
      isAdmin ? api.teams() : Promise.resolve([]),
      isNew ? Promise.resolve(null) : api.tasks(),
    ])
      .then(([people, teamData, tasks]) => {
        setEmployees(people);
        setTeams(teamData);
        if (isNew) {
          setCanManage(true);
          setAssignedEmployeeName("");
          reset({ title: "", description: "", assignedEmployee: "", team: "", priority: "Medium", status: "Pending", dueDate: today() });
          return;
        }
        const task = tasks.find((item) => identifier(item) === taskId);
        if (!task) throw new Error("Task not found");
        const ownerId = task.createdBy?._id || task.createdBy;
        const assigneeUserId = task.assignedEmployee?.user?._id || task.assignedEmployee?.user;
        const manageable = isAdmin || String(ownerId) === String(user?.id);
        setCanManage(manageable);
        setAssignedEmployeeName(task.assignedEmployee?.name || "");
        reset({
          title: task.title,
          description: task.description,
          assignedEmployee: task.assignedEmployee?._id || task.assignedEmployee || "",
          team: task.team?._id || task.team || "",
          priority: task.priority,
          status: task.status,
          dueDate: dateOnly(task.dueDate),
        });
        if (!manageable && assigneeUserId && String(assigneeUserId) !== String(user?.id)) throw new Error("Task not found");
      })
      .catch((failure) => setError(failure.message))
      .finally(() => setLoading(false));
  }, [taskId, isNew, isAdmin, user?.id, reset]);

  async function submit(data) {
    console.log(JSON.stringify(data, null, 2));
    setError("");
    setBusy(true);
    try {
      const payload = !isNew && !canManage
        ? { status: data.status }
        : isAdmin
          ? { ...data, title: data.title.trim(), description: data.description.trim() }
          : {
            title: data.title.trim(),
            description: data.description.trim(),
            status: data.status,
            priority: data.priority,
            dueDate: data.dueDate,
          };
      if (!isNew && !canManage) {
        await api.updateTask(taskId, payload);
        navigate("/tasks");
        return;
      }
      if (isAdmin) {
        if (!payload.assignedEmployee) payload.assignedEmployee = null;
        if (!payload.team) payload.team = null;
      }
      if (isNew) await api.createTask(payload);
      else await api.updateTask(taskId, payload);
      navigate("/tasks");
    } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }

  if (loading) return <Loading label="Loading task" />;
  return <div className="page-stack narrow-page">
    <Link to="/tasks" className="back-link"><ArrowLeft size={16} /> Back to tasks</Link>
    <section className="page-heading-row compact-heading"><div><span className="eyebrow">{isNew ? "MAKE IT ACTIONABLE" : "TASK DETAILS"}</span><h2 className="page-title">{isNew ? "Create a task" : "Edit task"}</h2><p className="page-subtitle">Give the task enough context for a clear handoff.</p></div></section>
    <form className="panel editor-form" onSubmit={handleSubmit(submit)} noValidate>
      <ErrorNotice error={error} />
      <label className="field"><span>Task title</span><input disabled={!canManage} aria-invalid={Boolean(errors.title)} {...register("title")} placeholder="What needs to get done?" />{errors.title && <span className="field-error">{errors.title.message}</span>}</label>
      <label className="field"><span>Description <small>10–5000 characters</small></span><textarea rows="5" disabled={!canManage} aria-invalid={Boolean(errors.description)} {...register("description")} placeholder="Add enough detail to help someone get started." />{errors.description && <span className="field-error">{errors.description.message}</span>}</label>
      <div className="form-grid-three">
        <label className="field"><span>Status</span><select aria-invalid={Boolean(errors.status)} {...register("status")}>{STATUSES.map((status) => <option key={status}>{status}</option>)}</select>{errors.status && <span className="field-error">{errors.status.message}</span>}</label>
        <label className="field"><span>Priority</span><select disabled={!canManage} aria-invalid={Boolean(errors.priority)} {...register("priority")}>{PRIORITIES.map((priority) => <option key={priority}>{priority}</option>)}</select>{errors.priority && <span className="field-error">{errors.priority.message}</span>}</label>
        <label className="field"><span>Due date</span><input type="date" min={today()} disabled={!canManage} aria-invalid={Boolean(errors.dueDate)} {...register("dueDate")} />{errors.dueDate && <span className="field-error">{errors.dueDate.message}</span>}</label>
      </div>
      {isAdmin ? <>
        <label className="field"><span>Assigned employee</span><select disabled={!canManage} aria-invalid={Boolean(errors.assignedEmployee)} {...register("assignedEmployee")}>
          <option value="">Leave unassigned</option>{employees.filter((employee) => employee.active && employee.user).map((employee) => <option key={employee._id} value={employee._id}>{employee.name} · {employee.title}</option>)}
        </select><small className="field-hint">Only active employee profiles linked to an active account can be assigned.</small>{errors.assignedEmployee && <span className="field-error">{errors.assignedEmployee.message}</span>}</label>
        <label className="field"><span>Assigned team</span><select disabled={!canManage} aria-invalid={Boolean(errors.team)} {...register("team")}><option value="">No team</option>{teams.filter((team) => team.active).map((team) => <option key={team._id} value={team._id}>{team.name}</option>)}</select>{errors.team && <span className="field-error">{errors.team.message}</span>}</label>
        {!employees.some((employee) => employee.active && employee.user) && <div className="notice notice-info">No active linked employees are available. You can still create this task unassigned.</div>}
      </> : assignedEmployeeName ? <div className="notice notice-info">Assigned employee: {assignedEmployeeName}. Only administrators can assign or reassign tasks.</div> : null}
      <div className="form-actions"><Link to="/tasks" className="button button-quiet">Cancel</Link><button disabled={busy} className="button button-primary">{busy ? "Saving…" : isNew ? "Create task" : "Save changes"} <ArrowRight size={16} /></button></div>
    </form>
  </div>;
}
