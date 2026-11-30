import { useState } from "react";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import TaskForm from "./pages/TaskForm";

export default function App() {
  // Which page is showing: "landing", "login", "register", "dashboard" or "task"
  const [page, setPage] = useState("landing");

  // Every page gets this function. go("login") opens the login page.
  const go = (name) => {
    setPage(name);
    window.scrollTo(0, 0);
  };

  return (
    <>
      {page === "landing" && <Landing go={go} />}
      {page === "login" && <Login go={go} />}
      {page === "register" && <Register go={go} />}
      {page === "dashboard" && <Dashboard go={go} />}
      {page === "task" && <TaskForm go={go} />}
    </>
  );
}
