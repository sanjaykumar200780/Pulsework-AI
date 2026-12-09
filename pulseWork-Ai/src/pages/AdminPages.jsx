import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Plus, Shield, Trash2, UserRound } from "lucide-react";
import { useAuth } from "../context/useAuth.js";
import { api } from "../lib/api.js";
import { EmptyState, ErrorNotice, Loading } from "../components/Feedback.jsx";

const emptyEmployee = { name: "", email: "", department: "", title: "", user: "", active: true };

export function EmployeesPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyEmployee);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);

  async function load() {
    setLoading(true);
    setError("");
    try { setEmployees(await api.employees()); } catch (failure) { setError(failure.message); } finally { setLoading(false); }
  }
  useEffect(() => {
    load();
    if (isAdmin) api.users().then(setUsers).catch((failure) => setError(failure.message));
  }, [isAdmin]);

  function openForm(employee = null) {
    setError("");
    setEditing(employee?._id || null);
    setForm(employee ? {
      name: employee.name,
      email: employee.email,
      department: employee.department,
      title: employee.title,
      user: employee.user || "",
      active: employee.active !== false,
    } : emptyEmployee);
    setShowForm(true);
  }

  async function saveEmployee(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = { ...form, user: form.user || null };
      if (editing) await api.updateEmployee(editing, payload);
      else await api.createEmployee(payload);
      setShowForm(false);
      await load();
    } catch (failure) { setError(failure.message); } finally { setBusy(false); }
  }

  async function removeEmployee(employee) {
    if (!window.confirm(`Remove employee profile for ${employee.name}? The current API deletes the record; it does not support deactivation.`)) return;
    try { await api.deleteEmployee(employee._id); await load(); } catch (failure) { setError(failure.message); }
  }

  if (loading) return <Loading label="Loading employee profiles" />;
  return <div className="page-stack">
    <section className="page-heading-row"><div><span className="eyebrow">THE PEOPLE BEHIND THE WORK</span><h2 className="page-title">Employee directory</h2><p className="page-subtitle">Employee profiles are separate from login accounts and their roles.</p></div>{isAdmin && <button className="button button-primary" onClick={() => openForm()}><Plus size={17} /> Add employee</button>}</section>
    <ErrorNotice error={error} onRetry={load} />
    {showForm && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}>
      <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="employee-form-title">
        <div className="modal-heading"><div><span className="eyebrow">EMPLOYEE PROFILE</span><h3 id="employee-form-title">{editing ? "Edit employee" : "Add employee"}</h3></div><button className="icon-button" onClick={() => setShowForm(false)} aria-label="Close">×</button></div>
        <form className="form-stack" onSubmit={saveEmployee}>
          <ErrorNotice error={error} />
          {[
            ["name", "Full name", "Morgan Lee"],
            ["email", "Work email", "morgan@company.com"],
            ["department", "Department", "Operations"],
            ["title", "Job title", "Team coordinator"],
          ].map(([key, label, placeholder]) => <label className="field" key={key}><span>{label}</span><input required value={form[key]} placeholder={placeholder} type={key === "email" ? "email" : "text"} onChange={(event) => setForm({ ...form, [key]: event.target.value })} /></label>)}
          {isAdmin && <>
            <label className="field"><span>Linked user account</span><select value={form.user} onChange={(event) => setForm({ ...form, user: event.target.value })}>
              <option value="">No linked account</option>
              {(Array.isArray(users) ? users : []).filter((account) => account.status === "active").map((account) => <option key={account._id || account.id} value={account._id || account.id}>{account.name} · {account.email}</option>)}
            </select></label>
            <label className="field checkbox-field"><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /><span>Active employee profile</span></label>
          </>}
          <div className="form-actions"><button type="button" className="button button-quiet" onClick={() => setShowForm(false)}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save profile"} <ArrowRight size={16} /></button></div>
        </form>
      </section>
    </div>}
    {employees.length ? <section className="employee-grid">{employees.map((employee, index) => <article className="employee-card" key={employee._id}>
      <div className={`employee-avatar tone-${index % 5}`}>{employee.name?.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}</div>
      <div className="employee-card-main"><h3>{employee.name}</h3><span>{employee.title}</span><small>{employee.department}</small></div>
      <a className="employee-email" href={`mailto:${employee.email}`}>{employee.email}</a>
      {isAdmin && <div className="employee-actions"><span className={`role-pill ${employee.active ? "" : "role-disabled"}`}>{employee.active ? "Active" : "Inactive"}</span><button className="text-button" onClick={() => openForm(employee)}>Edit profile</button><button className="icon-button danger-icon" aria-label={`Delete ${employee.name}`} onClick={() => removeEmployee(employee)}><Trash2 size={16} /></button></div>}
    </article>)}</section> : <section className="panel"><EmptyState title="No employee profiles yet" action={isAdmin && <button className="button button-primary" onClick={() => openForm()}><Plus size={16} /> Add an employee</button>}>Employee records are managed independently from login accounts.</EmptyState></section>}
  </div>;
}

export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function load() {
    setLoading(true);
    setError("");
    try { setUsers(await api.users()); } catch (failure) { setError(failure.message); } finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);

  async function setRole(account, role) {
    try {
      const changed = await api.updateRole(account._id || account.id, role);
      setUsers((items) => items.map((item) => (item._id || item.id) === (changed._id || changed.id) ? { ...item, ...changed } : item));
      setNotice(`Role updated for ${account.name}.`);
      setError("");
    } catch (failure) { setError(failure.message); }
  }

  async function setStatus(account, status) {
    try {
      const changed = await api.updateUserStatus(account._id || account.id, status);
      setUsers((items) => items.map((item) => (item._id || item.id) === (changed._id || changed.id) ? { ...item, ...changed } : item));
      setNotice(`Account ${status === "disabled" ? "disabled" : "reactivated"} for ${account.name}.`);
      setError("");
    } catch (failure) { setError(failure.message); }
  }

  if (loading) return <Loading label="Loading user accounts" />;
  return <div className="page-stack">
    <section className="page-heading-row"><div><span className="eyebrow">ACCOUNT ACCESS</span><h2 className="page-title">User management</h2><p className="page-subtitle">Control login roles. This does not change employee profiles.</p></div><span className="admin-badge"><Shield size={15} /> Admin only</span></section>
    <ErrorNotice error={error} onRetry={load} />
    {notice && <div className="notice notice-success" role="status">{notice}<button className="notice-dismiss" onClick={() => setNotice("")}>Dismiss</button></div>}
    <section className="panel list-panel">
      {users.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>User account</th><th>Email</th><th>Role</th><th>Status</th><th>Account created</th></tr></thead><tbody>
        {users.map((account) => <tr key={account._id || account.id}><td><span className="account-cell"><span className="avatar avatar-small">{account.name?.slice(0, 1)}</span><strong>{account.name}</strong></span></td><td>{account.email}</td><td><label className="sr-only" htmlFor={`role-${account._id || account.id}`}>Role for {account.name}</label><select id={`role-${account._id || account.id}`} className={`role-select ${account.role === "admin" ? "role-admin" : ""}`} value={account.role} onChange={(event) => setRole(account, event.target.value)}><option value="user">User</option><option value="admin">Admin</option></select></td><td><select className="role-select" value={account.status || "active"} onChange={(event) => setStatus(account, event.target.value)} aria-label={`Status for ${account.name}`}><option value="active">Active</option><option value="disabled">Disabled</option></select></td><td>{account.createdAt ? new Date(account.createdAt).toLocaleDateString() : "—"}</td></tr>)}
      </tbody></table></div> : <EmptyState title="No user accounts found">Accounts appear here after registration.</EmptyState>}
      <div className="table-footnote"><UserRound size={14} /> Public registration creates standard user accounts only.</div>
    </section>
  </div>;
}
