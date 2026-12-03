import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import {
  Bell, BriefcaseBusiness, ChevronLeft, ChevronRight, CircleUserRound,
  Files, LayoutDashboard, LogOut, Menu, Sparkles, Users, X, CheckSquare,
} from "lucide-react";

const navItems = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/employees", label: "Employees", icon: BriefcaseBusiness },
  { to: "/users", label: "Users", icon: Users, admin: true },
  { to: "/planner", label: "Project planner", icon: Sparkles },
  { to: "/files", label: "Files", icon: Files },
];

const headings = {
  "/": "Overview",
  "/tasks": "Tasks",
  "/employees": "Employee directory",
  "/users": "User management",
  "/planner": "Project planner",
  "/files": "Files",
};

export default function AppShell() {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const title = headings[location.pathname] || (location.pathname.includes("/edit") ? "Edit task" : "Workspace");

  return (
    <div className={`workspace ${collapsed ? "rail-collapsed" : ""}`}>
      {mobileOpen && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`} aria-label="Workspace navigation">
        <div className="brand-row">
          <NavLink to="/" className="brand">
            <span className="brand-mark"><span /></span>
            {!collapsed && <span className="brand-name">Workfold</span>}
          </NavLink>
          <button className="icon-button mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><X size={20} /></button>
        </div>
        <div className="workspace-label">{!collapsed && "WORKSPACE"}</div>
        <nav className="side-nav" aria-label="Primary">
          {navItems.filter((item) => !item.admin || user?.role === "admin").map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === "/"} title={collapsed ? label : undefined}
              onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={19} strokeWidth={1.8} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          {!collapsed && <div className="sidebar-note"><span className="status-dot" />Your team space is ready</div>}
          <button className="nav-link collapse-button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}>
            {collapsed ? <ChevronRight size={19} /> : <ChevronLeft size={19} />}<span>{collapsed ? "" : "Collapse rail"}</span>
          </button>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={21} /></button>
            <span className="breadcrumb">Workspace <span>/</span></span>
            <h1>{title}</h1>
          </div>
          <div className="topbar-actions">
            <span className="api-notice" title="The current API does not include notification routes"><Bell size={17} /> <span>Notifications unavailable</span></span>
            <div className="account-chip">
              <span className="avatar">{(user?.name || "U").slice(0, 1).toUpperCase()}</span>
              <span className="account-name">{user?.name || user?.email}</span>
              <span className="role-pill">{user?.role === "admin" ? "Admin" : "User"}</span>
            </div>
            <button className="icon-button signout" onClick={logout} title="Sign out" aria-label="Sign out"><LogOut size={18} /></button>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
        <footer className="workspace-footer"><span><CircleUserRound size={14} /> Personal workspace</span><span>Workfold · Team operations</span></footer>
      </div>
    </div>
  );
}
