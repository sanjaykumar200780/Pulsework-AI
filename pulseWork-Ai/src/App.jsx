import { useState } from "react";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import TaskForm from "./pages/TaskForm";
import Team from "./pages/Team";
import Files from "./pages/Files";
import AdminUsers from "./pages/AdminUsers";
import { clearSession, getStoredUser } from "./lib/api";

export default function App() {
  // The current screen is kept local so deep links are not required.
  const [user, setUser] = useState(getStoredUser);
  const [page, setPage] = useState(() => getStoredUser() ? "dashboard" : "landing");

  // Every page gets this function. go("login") opens the login page.
  const go = (name) => {
    const needsLogin = ["dashboard", "task", "team", "files", "admin"].includes(name);
    const nextPage = needsLogin && !user
      ? "login"
      : name === "admin" && user?.role !== "admin"
        ? "dashboard"
        : name;
    setPage(nextPage);
    window.scrollTo(0, 0);
  };

  const handleAuthenticated = (authenticatedUser) => {
    setUser(authenticatedUser);
    setPage("dashboard");
    window.scrollTo(0, 0);
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    go("landing");
  };

  return (
    <>
      {page === "landing" && <Landing go={go} />}
      {page === "login" && <Login go={go} onAuthenticated={handleAuthenticated} />}
      {page === "register" && <Register go={go} onAuthenticated={handleAuthenticated} />}
      {page === "dashboard" && <Dashboard go={go} user={user} onLogout={handleLogout} />}
      {page === "task" && <TaskForm go={go} />}
      {page === "team" && <Team go={go} user={user} />}
      {page === "files" && <Files go={go} />}
      {page === "admin" && user?.role === "admin" && <AdminUsers go={go} user={user} />}
    </>
  );
}
