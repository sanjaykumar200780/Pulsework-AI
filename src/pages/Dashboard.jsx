import { useEffect, useState } from "react";
import BrandMark from "../components/BrandMark";
import { deleteTask, getTaskStats, getTasks, updateTask } from "../lib/api";

const emptyStats = {
  total: 0,
  todo: 0,
  inProgress: 0,
  completed: 0,
  overdue: 0,
};

function formatDueDate(value) {
  if (!value) return "No date";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(new Date(year, month - 1, day));
}

function fetchDashboardData() {
  return Promise.all([getTasks(), getTaskStats()]);
}

export default function Dashboard({ go, user, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(emptyStats);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      const [taskData, statsData] = await fetchDashboardData();
      setError("");
      setTasks(taskData);
      setStats(statsData);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    fetchDashboardData()
      .then(([taskData, statsData]) => {
        if (cancelled) return;
        setTasks(taskData);
        setStats(statsData);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const changeStatus = async (id, status) => {
    setError("");
    try {
      await updateTask(id, { status });
      setLoading(true);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const removeTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    setError("");
    try {
      await deleteTask(id);
      setLoading(true);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const refreshDashboard = () => {
    setLoading(true);
    loadDashboard();
  };

  const summary = [
    { label: "Total tasks", value: stats.total },
    { label: "To do", value: stats.todo },
    { label: "In progress", value: stats.inProgress },
    { label: "Completed", value: stats.completed },
    { label: "Overdue", value: stats.overdue },
  ];

  return (
    <div className="min-h-screen flex bg-light-surface">
      <aside className="hidden md:flex w-60 shrink-0 min-h-screen bg-deep-teal text-on-deep-teal flex-col justify-between p-5">
        <div className="flex flex-col gap-8">
          <a href="#" className="inline-flex items-center gap-2.5 font-headline text-title-lg text-on-deep-teal" onClick={(event) => { event.preventDefault(); go("dashboard"); }}>
            <BrandMark size="small" />
            PulseWork AI
          </a>
          <nav className="flex flex-col gap-2" aria-label="Dashboard navigation">
            <button type="button" className="text-left px-3 py-2.5 rounded-md bg-mint text-on-mint font-label" onClick={() => go("dashboard")}>Dashboard</button>
            <button type="button" className="text-left px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle font-label" onClick={() => go("task")}>New task</button>
            <button type="button" className="text-left px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle font-label" onClick={() => go("team")}>Team</button>
            <button type="button" className="text-left px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle font-label" onClick={() => go("files")}>Files</button>
            {user?.role === "admin" && <button type="button" className="text-left px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle font-label" onClick={() => go("admin")}>Manage users</button>}
          </nav>
        </div>
        <div className="flex flex-col gap-3 border-t border-dark-surface-subtle pt-4">
          <p className="font-label text-label-md">{user?.name || "Your workspace"}</p>
          <button type="button" className="text-left text-teal-tint hover:text-on-deep-teal font-label" onClick={onLogout}>Log out</button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-5 lg:p-8 max-w-7xl mx-auto w-full flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-body text-body-sm text-text-muted">
              {new Intl.DateTimeFormat(undefined, { dateStyle: "full" }).format(new Date())}
            </p>
            <h1 className="font-headline text-headline-lg text-deep-teal">
              Welcome, {user?.name || "back"}
            </h1>
          </div>
          <div className="flex gap-3">
            <button type="button" className="md:hidden px-4 py-2 rounded-md border border-outline text-deep-teal" onClick={onLogout}>Log out</button>
            <button type="button" className="px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label" onClick={() => go("task")}>New task</button>
          </div>
        </header>

        {error && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-light-error p-4 text-light-error">
            <span>{error}</span>
            <button type="button" className="font-label underline" onClick={refreshDashboard}>Retry</button>
          </div>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4" aria-label="Task summary">
          {summary.map(({ label, value }) => (
            <article key={label} className="bg-light-surface-card rounded-lg border border-outline-subtle p-5 shadow-sm">
              <p className="font-label text-label-md text-text-muted">{label}</p>
              <p className="mt-2 font-headline text-headline-lg text-deep-teal tabular-nums">{loading ? "—" : value}</p>
            </article>
          ))}
        </section>

        <section className="bg-light-surface-card rounded-xl border border-outline-subtle shadow-sm overflow-hidden" aria-labelledby="tasks-heading">
          <div className="px-6 py-5 border-b border-outline-subtle flex items-center justify-between gap-4">
            <div>
              <h2 id="tasks-heading" className="font-headline text-title-lg text-deep-teal">Your tasks</h2>
              <p className="font-body text-body-sm text-text-muted">Tasks saved to your account</p>
            </div>
            <button type="button" className="font-label text-light-primary hover:text-deep-teal" onClick={refreshDashboard}>Refresh</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-outline-subtle bg-light-surface">
                  <th scope="col" className="px-6 py-3 font-label text-label-sm text-text-muted uppercase">Task</th>
                  <th scope="col" className="px-6 py-3 font-label text-label-sm text-text-muted uppercase">Assigned to</th>
                  <th scope="col" className="px-6 py-3 font-label text-label-sm text-text-muted uppercase">Priority</th>
                  <th scope="col" className="px-6 py-3 font-label text-label-sm text-text-muted uppercase">Due date</th>
                  <th scope="col" className="px-6 py-3 font-label text-label-sm text-text-muted uppercase">Status</th>
                  <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-subtle">
                {!loading && tasks.length === 0 && (
                  <tr><td colSpan="6" className="px-6 py-10 text-center font-body text-body-md text-text-muted">No tasks yet. Create one to get started.</td></tr>
                )}
                {tasks.map((task) => (
                  <tr key={task._id} className="hover:bg-light-surface transition-colors">
                    <td className="px-6 py-4">
                      <p className="font-label text-label-md text-deep-teal">{task.title}</p>
                      <p className="max-w-sm truncate font-body text-body-sm text-text-muted">{task.description}</p>
                    </td>
                    <td className="px-6 py-4 font-body text-body-sm text-light-on-surface">{task.assignedTo}</td>
                    <td className="px-6 py-4 font-label text-label-sm text-light-on-surface">{task.priority}</td>
                    <td className="px-6 py-4 font-body text-body-sm text-text-muted tabular-nums">{formatDueDate(task.dueDate)}</td>
                    <td className="px-6 py-4">
                      <select
                        aria-label={`Status for ${task.title}`}
                        value={task.status}
                        onChange={(event) => changeStatus(task._id, event.target.value)}
                        className="rounded-md border border-outline bg-light-surface-card px-2 py-1 font-body text-body-sm text-deep-teal"
                      >
                        <option>To Do</option>
                        <option>In Progress</option>
                        <option>Done</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button type="button" aria-label={`Delete ${task.title}`} className="font-label text-light-error hover:underline" onClick={() => removeTask(task._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {loading && (
                  <tr><td colSpan="6" className="px-6 py-10 text-center font-body text-body-md text-text-muted">Loading your tasks...</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
