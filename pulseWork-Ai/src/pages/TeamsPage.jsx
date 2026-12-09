import { useEffect, useState } from "react";
import { Plus, Trash2, UsersRound } from "lucide-react";
import { useAuth } from "../context/useAuth.js";
import { api } from "../lib/api.js";
import { EmptyState, ErrorNotice, Loading } from "../components/Feedback.jsx";

export default function TeamsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [teams, setTeams] = useState([]);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: "", members: [], active: true });

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [teamData, taskData] = await Promise.all([api.teams(), api.tasks()]);
      setTeams(teamData);
      setTasks(taskData);
    } catch (failure) { setError(failure.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function open(team = null) {
    setError("");
    setEditing(team?._id || null);
    setAvailableUsers([]);
    setForm({
      name: team?.name || "",
      members: [],
      active: team ? team.active !== false : true,
    });
    setShowForm(true);
    setLoadingMembers(true);
    try {
      const candidates = await api.availableTeamUsers(team?._id || null);
      const unlinkedExisting = (team?.members || [])
        .filter((member) => member && !member.user)
        .map((member) => ({
          id: member._id,
          name: member.name,
          email: member.email || member.title || "Employee profile",
          role: "employee",
          inCurrentTeam: true,
        }));
      const merged = [...candidates, ...unlinkedExisting];
      setAvailableUsers(merged);
      setForm((current) => ({
        ...current,
        members: merged.filter((candidate) => candidate.inCurrentTeam).map((candidate) => candidate.id),
      }));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoadingMembers(false);
    }
  }

  function toggleMember(memberId) {
    setForm((current) => {
      const exists = current.members.includes(memberId);
      return {
        ...current,
        members: exists
          ? current.members.filter((id) => id !== memberId)
          : [...current.members, memberId],
      };
    });
  }

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (editing) await api.updateTeam(editing, form);
      else await api.createTeam(form);
      setShowForm(false);
      await load();
    } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }

  async function remove(team) {
    if (!window.confirm(`Delete or deactivate ${team.name}?`)) return;
    try { await api.deleteTeam(team._id); await load(); } catch (failure) { setError(failure.message); }
  }

  if (loading) return <Loading label="Loading teams" />;
  return <div className="page-stack">
    <section className="page-heading-row"><div><span className="eyebrow">WORK TOGETHER</span><h2 className="page-title">Teams</h2><p className="page-subtitle">Add available users who are not in a team yet and monitor team task workload.</p></div>{isAdmin && <button className="button button-primary" onClick={() => open()}><Plus size={17} /> Add team</button>}</section>
    <ErrorNotice error={error} onRetry={load} />
    {showForm && isAdmin && <section className="panel editor-form">
      <form className="form-stack" onSubmit={save}>
        <h3>{editing ? "Edit team" : "Create team"}</h3>
        <label className="field"><span>Team name</span><input required minLength="2" maxLength="100" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="e.g. Product Engineering" /></label>
        <div className="field">
          <span>Available users <small>{form.members.length} selected</small></span>
          {loadingMembers ? <p className="field-hint">Loading available users…</p> : availableUsers.length ? <div className="member-picker" role="group" aria-label="Available users">
            {availableUsers.map((candidate) => <label className="member-option" key={candidate.id}>
              <input type="checkbox" checked={form.members.includes(candidate.id)} onChange={() => toggleMember(candidate.id)} />
              <span className="member-option-info">
                <strong>{candidate.name}</strong>
                <small>{candidate.email}</small>
              </span>
              <span className="role-pill">{candidate.role === "admin" ? "Admin" : candidate.role === "employee" ? "Employee" : "User"}</span>
            </label>)}
          </div> : <div className="notice notice-info">No eligible active accounts found. Accounts already on another active team are hidden.</div>}
          <small className="field-hint">Only active users who have not joined any other team are shown here.</small>
        </div>
        <label className="field checkbox-field"><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /><span>Active team</span></label>
        <div className="form-actions"><button type="button" className="button button-quiet" onClick={() => setShowForm(false)}>Cancel</button><button className="button button-primary" disabled={busy || loadingMembers}>{busy ? "Saving…" : "Save team"}</button></div>
      </form>
    </section>}
    {teams.length ? <section className="employee-grid">{teams.map((team) => {
      const workload = tasks.filter((task) => String(task.team?._id || task.team || "") === String(team._id)).length;
      const memberNames = team.members?.map((member) => member.name).filter(Boolean).join(", ");
      return <article className="employee-card" key={team._id}>
        <div className="employee-avatar"><UsersRound size={20} /></div>
        <div className="employee-card-main">
          <h3>{team.name}</h3>
          <span>{team.members?.length || 0} {team.members?.length === 1 ? "member" : "members"}</span>
          <small>{memberNames || "No members assigned"}</small>
          <small>{workload} assigned {workload === 1 ? "task" : "tasks"}</small>
        </div>
        {isAdmin && <div className="employee-actions"><button className="text-button" onClick={() => open(team)}>Edit team</button><button className="icon-button danger-icon" onClick={() => remove(team)} aria-label={`Delete ${team.name}`}><Trash2 size={16} /></button></div>}
      </article>;
    })}</section> : <section className="panel"><EmptyState title="No teams yet" action={isAdmin && <button className="button button-primary" onClick={() => open()}><Plus size={16} /> Create a team</button>}>Teams keep user membership and task assignment organized.</EmptyState></section>}
  </div>;
}
