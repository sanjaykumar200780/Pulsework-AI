const isLocalHost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
const defaultApiUrl = `${window.location.protocol}//${window.location.hostname}:5000/api`;
const configuredApiUrl = (import.meta.env.VITE_API_URL || "").trim().replace(/\/$/, "");
const API_URL = (configuredApiUrl || defaultApiUrl).replace(/\/$/, "");
let unauthorizedHandler = () => {};
let authToken = sessionStorage.getItem("pulsework_token");

function fetchErrorMessage(error) {
  if (!configuredApiUrl && !isLocalHost) {
    return "Backend URL is not configured (VITE_API_URL is missing in the frontend deployment).";
  }
  if (error?.name === "TimeoutError" || error?.name === "AbortError") {
    return "The API timed out while starting up. Please wait a moment and try again.";
  }
  return "Unable to reach the API. Check your connection, backend URL, and CORS settings.";
}

export function getAuthToken() {
  return authToken;
}

function setAuthToken(token) {
  authToken = token;
  if (token) sessionStorage.setItem("pulsework_token", token);
  else sessionStorage.removeItem("pulsework_token");
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

function csrfToken() {
  const entry = document.cookie.split("; ").find((cookie) => cookie.startsWith("csrfToken="));
  return entry ? decodeURIComponent(entry.slice("csrfToken=".length)) : null;
}

async function getCsrfToken() {
  const token = csrfToken();
  if (token) return token;

  let response;
  try {
    response = await fetch(`${API_URL}/auth/csrf`, {
      credentials: "include",
      signal: AbortSignal.timeout(60000),
    });
  } catch (error) {
    throw new Error(fetchErrorMessage(error));
  }
  if (!response.ok) throw new Error(`Unable to obtain CSRF token (${response.status})`);

  const body = await response.json();
  if (typeof body.csrfToken !== "string" || !body.csrfToken) {
    throw new Error("The API did not return a CSRF token.");
  }
  return body.csrfToken;
}

export async function request(path, options = {}) {
  const { auth = true, ...init } = options;
  const headers = new Headers(init.headers || {});
  const method = (init.method || "GET").toUpperCase();
  const isForm = init.body instanceof FormData;
  const isPublicAuth = path === "/auth/login" || path === "/auth/register";

  if (init.body && !isForm && typeof init.body !== "string") {
    headers.set("Content-Type", "application/json");
    init.body = JSON.stringify(init.body);
  }
  if (auth && authToken) headers.set("Authorization", `Bearer ${authToken}`);
  if (!authToken && !isPublicAuth && ["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
    headers.set("x-csrf-token", await getCsrfToken());
  }

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers,
      credentials: "include",
      signal: init.signal || AbortSignal.timeout(60000),
    });
  } catch (error) {
    throw new Error(fetchErrorMessage(error));
  }

  if (response.status === 401 && auth) {
    setAuthToken(null);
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
  health: () => request("/health", { auth: false }),
  login: async (credentials) => {
    const result = await request("/auth/login", { method: "POST", body: credentials, auth: false });
    setAuthToken(result.token);
    return result;
  },
  register: async (details) => {
    const result = await request("/auth/register", { method: "POST", body: details, auth: false });
    setAuthToken(result.token);
    return result;
  },
  me: async () => (await request("/auth/me")).user,
  logout: async () => {
    try {
      return await request("/auth/logout", { method: "POST" });
    } finally {
      setAuthToken(null);
    }
  },
  tasks: async () => {
    const data = await request("/tasks");
    if (!Array.isArray(data.tasks)) throw new Error("The API returned an invalid task list.");
    return data.tasks;
  },
  stats: () => request("/tasks/stats"),
  createTask: async (task) => (await request("/tasks", { method: "POST", body: task })).task,
  updateTask: async (id, task) => (await request(`/tasks/${id}`, { method: "PATCH", body: task })).task,
  deleteTask: (id) => request(`/tasks/${id}`, { method: "DELETE" }),
  employees: async () => {
    const data = await request("/employees");
    if (!Array.isArray(data.employees)) throw new Error("The API returned an invalid employee list.");
    return data.employees;
  },
  createEmployee: (employee) => request("/employees", { method: "POST", body: employee }),
  updateEmployee: (id, employee) => request(`/employees/${id}`, { method: "PATCH", body: employee }),
  deleteEmployee: (id) => request(`/employees/${id}`, { method: "DELETE" }),
  users: async () => {
    const data = await request("/admin/users");
    if (!Array.isArray(data.users)) throw new Error("The API returned an invalid user list.");
    return data.users;
  },
  updateRole: async (id, role) => (await request(`/admin/users/${id}/role`, { method: "PATCH", body: { role } })).user,
  updateUserStatus: async (id, status) => (await request(`/admin/users/${id}/status`, { method: "PATCH", body: { status } })).user,
  teams: async () => {
    const data = await request("/teams");
    if (!Array.isArray(data.teams)) throw new Error("The API returned an invalid team list.");
    return data.teams;
  },
  availableTeamUsers: async (teamId) => {
    const query = teamId ? `?teamId=${encodeURIComponent(teamId)}` : "";
    const data = await request(`/teams/available-users${query}`);
    if (!Array.isArray(data.users)) throw new Error("The API returned an invalid available user list.");
    return data.users;
  },
  createTeam: async (team) => (await request("/teams", { method: "POST", body: team })).team,
  updateTeam: async (id, team) => (await request(`/teams/${id}`, { method: "PATCH", body: team })).team,
  deleteTeam: (id) => request(`/teams/${id}`, { method: "DELETE" }),
  describeTask: async (details) => (await request("/ai/task-description", { method: "POST", body: details })).draft,
  planProject: async (formData) => (await request("/ai/project-plan", { method: "POST", body: formData })).plan,
  files: async () => {
    const data = await request("/uploads");
    if (!Array.isArray(data.files)) throw new Error("The API returned an invalid file list.");
    return data.files;
  },
  upload: (formData) => request("/uploads", { method: "POST", body: formData }),
  deleteFile: (id) => request(`/uploads/${id}`, { method: "DELETE" }),
  downloadFile: (id, filename) => download(`/uploads/${id}/download`, filename),
  notifications: async () => {
    const data = await request("/notifications");
    if (!Array.isArray(data.notifications)) throw new Error("The API returned an invalid notification list.");
    return data.notifications;
  },
  markNotificationRead: async (id) => (await request(`/notifications/${id}/read`, { method: "PATCH" })).notification,
};
