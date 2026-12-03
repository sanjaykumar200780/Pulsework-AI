import { useEffect, useMemo, useState } from "react";
import { ArrowRight, CalendarDays, Check, Circle, Clock3, Plus, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../lib/api.js";
import { EmptyState, ErrorNotice, Loading } from "../components/Feedback.jsx";

const TODAY = new Date().toISOString().slice(0, 10);
const statusClass = (status) => status === "Completed" ? "status-done" : status === "In Progress" ? "status-progress" : "status-todo";
const dueDay = (date) => date ? String(date).slice(0, 10) : "";
const dateLabel = (date) => date ? new Date(`${dueDay(date)}T00:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" }) : "No date";

export default function DashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All tasks");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [taskData, statData, people] = await Promise.all([api.tasks(), api.stats(), api.employees()]);
      setTasks(taskData);
      setStats(statData);
      setEmployees(people);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const list = tasks.filter((task) => filter === "All tasks" || task.status === filter);
    return [...list].sort((a, b) => (a.dueDate || "").localeCompare(b.dueDate || "")).slice(0, 5);
  }, [tasks, filter]);
  const inFlight = tasks.filter((task) => task.status !== "Completed" && dueDay(task.dueDate) >= TODAY);
  const dueSoon = inFlight.filter((task) => dueDay(task.dueDate) <= new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const workload = employees.map((employee) => ({
    employee,
    count: tasks.filter((task) => String(task.assignedEmployee?._id || task.assignedEmployee || "") === String(employee._id)).length,
  })).filter((item) => item.count).slice(0, 4);

  if (loading) return <Loading />;
  return <div className="page-stack">
    <section className="welcome-row">
      <div><span className="eyebrow">YOUR WORKSPACE · {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }).toUpperCase()}</span><h2 className="page-title">A good day to make progress.</h2><p className="page-subtitle">A clear view of what’s moving and what needs your attention.</p></div>
      <Link to="/tasks/new" className="button button-primary"><Plus size={17} /> New task</Link>
    </section>
    <ErrorNotice error={error} onRetry={load} />
    <div className="metrics-grid">
      <Metric label="All tasks" value={stats?.total ?? tasks.length} icon={<Circle size={18} />} note="Across your workspace" />
      <Metric label="In progress" value={stats?.inProgress ?? 0} icon={<TrendingUp size={18} />} note="Currently underway" />
      <Metric label="Completed" value={stats?.completed ?? 0} icon={<Check size={18} />} note="Ready for what’s next" />
      <Metric label="Overdue" value={stats?.overdue ?? 0} icon={<Clock3 size={18} />} note="Needs a closer look" alert={Boolean(stats?.overdue)} />
    </div>
    <div className="dashboard-grid">
      <section className="panel task-panel">
        <div className="panel-heading"><div><span className="eyebrow">STAY IN THE FLOW</span><h3>Tasks to keep in view</h3></div><Link to="/tasks" className="quiet-link">View all <ArrowRight size={15} /></Link></div>
        <div className="filter-tabs" role="group" aria-label="Filter dashboard tasks">
          {["All tasks", "Pending", "In Progress"].map((item) => <button key={item} className={filter === item ? "selected" : ""} onClick={() => setFilter(item)}>{item}</button>)}
        </div>
        {filtered.length ? <div className="task-preview-list">{filtered.map((task) => <TaskPreview key={task._id} task={task} />)}</div>
          : <EmptyState title="Nothing here yet" action={<Link className="text-button" to="/tasks/new">Create your first task <ArrowRight size={14} /></Link>}>Try another filter or add a new task.</EmptyState>}
      </section>
      <div className="side-panels">
        <section className="panel deadline-panel">
          <div className="panel-heading"><div><span className="eyebrow">NEXT 7 DAYS</span><h3>Coming up</h3></div><CalendarDays size={19} className="subtle-icon" /></div>
          {dueSoon.length ? <div className="deadline-list">{dueSoon.slice(0, 4).map((task) => <div className="deadline-item" key={task._id}><span className="deadline-date">{dateLabel(task.dueDate)}</span><Link to={`/tasks/${task._id}/edit`}>{task.title}</Link></div>)}</div> : <p className="muted-copy">No upcoming deadlines. Enjoy the breathing room.</p>}
        </section>
        <section className="panel workload-panel">
          <div className="panel-heading"><div><span className="eyebrow">PEOPLE & WORK</span><h3>Team workload</h3></div><span className="tiny-count">{employees.length} profiles</span></div>
          {workload.length ? <div className="workload-list">{workload.map(({ employee, count }) => <div className="workload-item" key={employee._id}><span className="avatar avatar-small">{employee.name?.slice(0, 1)}</span><div className="workload-person"><strong>{employee.name}</strong><span>{employee.department}</span></div><b>{count}</b></div>)}</div> : <p className="muted-copy">No assigned tasks yet. Team workload is based on the tasks in your account.</p>}
        </section>
      </div>
    </div>
    <div className="notice notice-info"><span className="notice-symbol">i</span><span>Notifications aren’t available in the current API. This dashboard shows tasks and deadlines from your account instead.</span></div>
  </div>;
}

function Metric({ label, value, icon, note, alert }) {
  return <article className={`metric-card ${alert ? "metric-alert" : ""}`}><div className="metric-top"><span>{label}</span><span className="metric-icon">{icon}</span></div><strong>{value}</strong><small>{note}</small></article>;
}

function TaskPreview({ task }) {
  return <article className="task-preview">
    <span className={`task-check ${task.status === "Completed" ? "checked" : ""}`} aria-hidden="true">{task.status === "Completed" && <Check size={13} />}</span>
    <div className="task-preview-main"><Link to={`/tasks/${task._id}/edit`} className="task-name">{task.title}</Link><span className="task-meta">{task.priority} priority <span>·</span> Due {dateLabel(task.dueDate)}</span></div>
    <span className={`status-pill ${statusClass(task.status)}`}>{task.status}</span>
  </article>;
}
