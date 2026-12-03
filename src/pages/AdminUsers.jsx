import { useEffect, useState } from "react";
import { getAdminUsers, updateUserRole } from "../lib/api";

export default function AdminUsers({ go, user }) {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");

  useEffect(() => {
    let cancelled = false;
    getAdminUsers()
      .then((items) => {
        if (cancelled) return;
        setUsers(items);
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

  const changeRole = async (account, role) => {
    setUpdating(account._id);
    setError("");
    try {
      const updated = await updateUserRole(account._id, role);
      setUsers((current) => current.map((item) => item._id === account._id ? { ...item, role: updated.role } : item));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setUpdating("");
    }
  };

  return (
    <main className="min-h-screen bg-light-surface p-5 lg:p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header>
          <button type="button" className="font-label text-light-primary" onClick={() => go("dashboard")}>← Dashboard</button>
          <h1 className="mt-2 font-headline text-headline-lg text-deep-teal">User management</h1>
          <p className="font-body text-body-md text-text-muted">Manage account roles. New registrations are always standard users.</p>
        </header>

        {error && <p role="alert" className="rounded-md border border-light-error p-4 text-light-error">{error}</p>}

        <section className="overflow-hidden rounded-xl border border-outline-subtle bg-light-surface-card shadow-sm">
          <div className="border-b border-outline-subtle px-6 py-5">
            <h2 className="font-headline text-title-lg text-deep-teal">Accounts</h2>
            <p className="font-body text-body-sm text-text-muted">Signed in as {user.name}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-light-surface">
                <tr>
                  {["Name", "Email", "Created", "Role"].map((label) => (
                    <th key={label} scope="col" className="px-6 py-3 font-label text-label-sm uppercase text-text-muted">{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-subtle">
                {users.map((account) => (
                  <tr key={account._id}>
                    <td className="px-6 py-4 font-label text-deep-teal">{account.name}</td>
                    <td className="px-6 py-4 text-light-on-surface">{account.email}</td>
                    <td className="px-6 py-4 text-text-muted">{new Date(account.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4">
                      <select
                        aria-label={`Role for ${account.email}`}
                        value={account.role}
                        disabled={updating === account._id || account._id === user.id}
                        onChange={(event) => changeRole(account, event.target.value)}
                        className="rounded-md border border-outline bg-light-surface-card px-3 py-2 text-deep-teal disabled:opacity-60"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {!loading && users.length === 0 && <tr><td colSpan="4" className="px-6 py-10 text-center text-text-muted">No user accounts found.</td></tr>}
                {loading && <tr><td colSpan="4" className="px-6 py-10 text-center text-text-muted">Loading accounts...</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
