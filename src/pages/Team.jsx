import { useCallback, useEffect, useState } from "react";
import { deleteEmployee, getEmployees, saveEmployee } from "../lib/api";

const emptyEmployee = { name: "", email: "", department: "", title: "" };

export default function Team({ go, user }) {
  const [employees, setEmployees] = useState([]);
  const [form, setForm] = useState(emptyEmployee);
  const [editingId, setEditingId] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadEmployees = useCallback(async () => {
    try {
      setEmployees(await getEmployees());
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getEmployees()
      .then((items) => {
        if (cancelled) return;
        setEmployees(items);
        setError("");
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

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const resetForm = () => {
    setEditingId("");
    setForm(emptyEmployee);
  };

  const submitEmployee = async (event) => {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await saveEmployee(form, editingId);
      resetForm();
      await loadEmployees();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  };

  const editEmployee = (employee) => {
    setEditingId(employee._id);
    setForm({
      name: employee.name,
      email: employee.email,
      department: employee.department,
      title: employee.title,
    });
  };

  const removeEmployee = async (employee) => {
    if (!window.confirm(`Delete ${employee.name}?`)) return;
    setError("");
    try {
      await deleteEmployee(employee._id);
      await loadEmployees();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="min-h-screen bg-light-surface p-5 lg:p-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <button type="button" className="font-label text-light-primary" onClick={() => go("dashboard")}>← Dashboard</button>
            <h1 className="mt-2 font-headline text-headline-lg text-deep-teal">Team</h1>
            <p className="font-body text-body-md text-text-muted">Employees are saved in your PulseWork database.</p>
          </div>
          <p className="font-label text-label-md text-text-muted">{user?.name}</p>
        </header>

        {error && <p role="alert" className="rounded-md border border-light-error p-4 text-light-error">{error}</p>}

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section className="overflow-hidden rounded-xl border border-outline-subtle bg-light-surface-card shadow-sm">
            <h2 className="border-b border-outline-subtle px-6 py-5 font-headline text-title-lg text-deep-teal">Employees</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-light-surface">
                  <tr>
                    {["Name", "Email", "Department", "Title", ...(user?.role === "admin" ? ["Actions"] : [])].map((label) => (
                      <th key={label} scope="col" className="px-5 py-3 font-label text-label-sm uppercase text-text-muted">{label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-subtle">
                  {!loading && employees.length === 0 && (
                    <tr><td colSpan={user?.role === "admin" ? 5 : 4} className="px-5 py-10 text-center text-text-muted">No employees added yet.</td></tr>
                  )}
                  {employees.map((employee) => (
                    <tr key={employee._id}>
                      <td className="px-5 py-4 font-label text-deep-teal">{employee.name}</td>
                      <td className="px-5 py-4 text-light-on-surface">{employee.email}</td>
                      <td className="px-5 py-4 text-light-on-surface">{employee.department}</td>
                      <td className="px-5 py-4 text-light-on-surface">{employee.title}</td>
                      {user?.role === "admin" && (
                        <td className="whitespace-nowrap px-5 py-4 text-right">
                          <button type="button" className="mr-3 font-label text-light-primary" onClick={() => editEmployee(employee)}>Edit</button>
                          <button type="button" className="font-label text-light-error" onClick={() => removeEmployee(employee)}>Delete</button>
                        </td>
                      )}
                    </tr>
                  ))}
                  {loading && <tr><td colSpan={user?.role === "admin" ? 5 : 4} className="px-5 py-10 text-center text-text-muted">Loading employees...</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          {user?.role === "admin" && (
            <form onSubmit={submitEmployee} className="flex flex-col gap-4 rounded-xl border border-outline-subtle bg-light-surface-card p-6 shadow-sm">
              <h2 className="font-headline text-title-lg text-deep-teal">{editingId ? "Edit employee" : "Add employee"}</h2>
              {[
                ["name", "Name", "Taylor Morgan"],
                ["email", "Email", "taylor@example.com"],
                ["department", "Department", "Design"],
                ["title", "Title", "Product designer"],
              ].map(([name, label, placeholder]) => (
                <label key={name} className="flex flex-col gap-1.5 font-label text-label-md text-deep-teal">
                  {label}
                  <input
                    name={name}
                    type={name === "email" ? "email" : "text"}
                    required
                    value={form[name]}
                    onChange={updateField}
                    placeholder={placeholder}
                    className="rounded-md border border-outline bg-light-surface-card px-3 py-2 font-body text-body-md"
                  />
                </label>
              ))}
              <div className="flex gap-3">
                <button disabled={saving} className="rounded-md bg-light-primary px-4 py-2 font-label text-light-on-primary disabled:opacity-60">
                  {saving ? "Saving..." : editingId ? "Save changes" : "Add employee"}
                </button>
                {editingId && <button type="button" className="rounded-md border border-outline px-4 py-2" onClick={resetForm}>Cancel</button>}
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
