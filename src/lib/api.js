const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const TOKEN_KEY = "pulseworkToken";
const USER_KEY = "pulseworkUser";

async function request(path, options = {}) {
  const token = localStorage.getItem(TOKEN_KEY);
  const isFormData = options.body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(!isFormData ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  const text = await response.text();
  let payload = {};

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { message: text };
    }
  }

  if (!response.ok) {
    throw new Error(payload.message || `Request failed (${response.status})`);
  }

  return payload;
}

function saveSession({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export function getStoredUser() {
  const storedUser = localStorage.getItem(USER_KEY);
  return storedUser ? JSON.parse(storedUser) : null;
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function loginUser(credentials) {
  return saveSession(await request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  }));
}

export async function registerUser(details) {
  return saveSession(await request("/auth/register", {
    method: "POST",
    body: JSON.stringify(details),
  }));
}

export function getTasks() {
  return request("/tasks");
}

export function getTaskStats() {
  return request("/tasks/stats");
}

export function createTask(task) {
  return request("/tasks", {
    method: "POST",
    body: JSON.stringify(task),
  });
}

export function updateTask(id, changes) {
  return request(`/tasks/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(changes),
  });
}

export function deleteTask(id) {
  return request(`/tasks/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function getEmployees() {
  return request("/employees");
}

export function saveEmployee(employee, id) {
  return request(id ? `/employees/${encodeURIComponent(id)}` : "/employees", {
    method: id ? "PATCH" : "POST",
    body: JSON.stringify(employee),
  });
}

export function deleteEmployee(id) {
  return request(`/employees/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export function getAdminUsers() {
  return request("/admin/users");
}

export function updateUserRole(id, role) {
  return request(`/admin/users/${encodeURIComponent(id)}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role }),
  });
}

export function getFiles() {
  return request("/uploads");
}

export function uploadFile(file) {
  const data = new FormData();
  data.append("file", file);
  return request("/uploads", { method: "POST", body: data });
}

export function deleteFile(id) {
  return request(`/uploads/${encodeURIComponent(id)}`, { method: "DELETE" });
}

export async function downloadFile(id, filename) {
  const token = localStorage.getItem(TOKEN_KEY);
  const response = await fetch(
    `${API_BASE_URL}/uploads/${encodeURIComponent(id)}/download`,
    { headers: token ? { Authorization: `Bearer ${token}` } : {} },
  );
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new Error(payload.message || `Request failed (${response.status})`);
  }

  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
