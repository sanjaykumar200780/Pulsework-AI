const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");
let unauthorizedHandler = () => {};

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

function csrfToken() {
  const entry = document.cookie.split("; ").find((cookie) => cookie.startsWith("csrfToken="));
  return entry ? decodeURIComponent(entry.slice("csrfToken=".length)) : null;
}

export async function request(path, options = {}) {
  const { auth = true, ...init } = options;
  const headers = new Headers(init.headers || {});
  const method = (init.method || "GET").toUpperCase();
  const isForm = init.body instanceof FormData;

  if (init.body && !isForm && typeof init.body !== "string") {
    headers.set("Content-Type", "application/json");
    init.body = JSON.stringify(init.body);
  }
  if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    const csrf = csrfToken();
    if (csrf) headers.set("x-csrf-token", csrf);
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers,
      credentials: "include",
    });
  } catch {
    throw new Error("Unable to reach the API. Check your connection and backend URL.");
  }

  if (response.status === 401 && auth) {
    unauthorizedHandler();
  }

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (typeof body.message === "string") message = body.message;
      else if (Array.isArray(body.errors)) message = body.errors.map((error) => error.message).join(", ");
    } catch {
      // Keep the HTTP status message when the server does not send JSON.
    }
    if (response.status === 403) throw new Error(`Access denied: ${message}`);
    throw new Error(message);
  }

  if (response.status === 204) return null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) return response.json();
  return response.blob();
}

export async function download(path, filename) {
  const blob = await request(path);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export const api = {
  login: (credentials) => request("/auth/login", { method: "POST", body: credentials, auth: false }),
  register: (details) => request("/auth/register", { method: "POST", body: details, auth: false }),
  me: async () => (await request("/auth/me")).user,
  logout: () => request("/auth/logout", { method: "POST" }),
  tasks: async () => {
    const data = await request("/tasks");
    if (!Array.isArray(data.tasks)) throw new Error("The API returned an invalid task list.");
    return data.tasks;
  },
  stats: () => request("/tasks/stats"),
  createTask: (task) => request("/tasks", { method: "POST", body: task }),
  updateTask: (id, task) => request(`/tasks/${id}`, { method: "PATCH", body: task }),
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),
  employees: async () => {
    const data = await request("/employees");
    if (!Array.isArray(data.employees)) throw new Error("The API returned an invalid employee list.");
    return data.employees;
  },
  createEmployee: (employee) => request("/employees", { method: "POST", body: employee }),
  updateEmployee: (id, employee) => request(`/employees/${id}`, { method: "PATCH", body: employee }),
  deleteEmployee: (id) => request(`/employees/${id}`, { method: "DELETE" }),
  users: () => request("/admin/users"),
  updateRole: (id, role) => request(`/admin/users/${id}/role`, { method: "PATCH", body: { role } }),
  files: () => request("/uploads"),
  upload: (formData) => request("/uploads", { method: "POST", body: formData }),
  deleteFile: (id) => request(`/uploads/${id}`, { method: "DELETE" }),
  downloadFile: (id, filename) => download(`/uploads/${id}/download`, filename),
};
