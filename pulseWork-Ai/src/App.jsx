import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "./components/AppShell.jsx";
import { Loading } from "./components/Feedback.jsx";
import { useAuth } from "./context/useAuth.js";
import { LoginPage, RegisterPage } from "./pages/AuthPages.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import { EmployeesPage, UsersPage } from "./pages/AdminPages.jsx";
import FilesPage from "./pages/FilesPage.jsx";
import PlannerPage from "./pages/PlannerPage.jsx";
import TasksPage, { TaskEditorPage } from "./pages/TasksPage.jsx";
import TeamsPage from "./pages/TeamsPage.jsx";

function Protected({ children, admin = false }) {
  const { user, checking } = useAuth();
  if (checking) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && user.role !== "admin") return <Navigate to="/access-denied" replace />;
  return children;
}

function AccessDenied() {
  return <main className="standalone-message"><span className="eyebrow">ACCESS DENIED</span><h1>This space is for admins.</h1><p>Your account doesn’t have permission to view this page.</p><a className="button button-primary" href="/">Back to overview</a></main>;
}

export default function App() {
  const { checking } = useAuth();
  if (checking) return <Loading />;

  return <Routes>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route element={<Protected><AppShell /></Protected>}>
      <Route index element={<DashboardPage />} />
      <Route path="tasks" element={<TasksPage />} />
      <Route path="tasks/:taskId/edit" element={<TaskEditorPage />} />
      <Route path="tasks/new" element={<Protected admin><TaskEditorPage /></Protected>} />
      <Route path="employees" element={<EmployeesPage />} />
      <Route path="teams" element={<TeamsPage />} />
      <Route path="users" element={<Protected admin><UsersPage /></Protected>} />
      <Route path="planner" element={<PlannerPage />} />
      <Route path="files" element={<FilesPage />} />
    </Route>
    <Route path="/access-denied" element={<Protected><AccessDenied /></Protected>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>;
}
