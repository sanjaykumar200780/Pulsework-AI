import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/useAuth.js";
import { useRealtime, useRealtimeEvent } from "../context/useRealtime.js";
import { api } from "../lib/api.js";
import {
  Bell, BriefcaseBusiness, ChevronLeft, ChevronRight, CircleUserRound,
  Files, LayoutDashboard, LogOut, Menu, Sparkles, Users, UsersRound, X, CheckSquare,
} from "lucide-react";

const navItems = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/tasks", label: "Tasks", icon: CheckSquare },
  { to: "/employees", label: "Employees", icon: BriefcaseBusiness },
  { to: "/teams", label: "Teams", icon: UsersRound },
  { to: "/users", label: "Users", icon: Users, admin: true },
  { to: "/planner", label: "Project planner", icon: Sparkles },
  { to: "/files", label: "Files", icon: Files },
];

const headings = {
  "/": "Overview",
  "/tasks": "Tasks",
  "/employees": "Employee directory",
  "/teams": "Teams",
  "/users": "User management",
  "/planner": "Project planner",
  "/files": "Files",
};

export default function AppShell() {
  const { user, logout } = useAuth();
  const { connected } = useRealtime();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [notificationsError, setNotificationsError] = useState("");
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const location = useLocation();
  const title = headings[location.pathname] || (location.pathname.includes("/edit") ? "Edit task" : "Workspace");
  const unreadCount = notifications.filter((notification) => !notification.readAt).length;

  useEffect(() => () => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
  }, []);

  useRealtimeEvent("notification:new", (notification) => {
    if (!notification?._id) return;
    setNotifications((items) => items.some((item) => item._id === notification._id) ? items : [notification, ...items]);
    setToast(notification);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 5000);
  });

  async function loadNotifications() {
    setNotificationsLoading(true);
    setNotificationsError("");
    try {
      setNotifications(await api.notifications());
    } catch (failure) {
      setNotificationsError(failure.message);
    } finally {
      setNotificationsLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
  }, []);

  async function markNotificationRead(notification) {
    if (notification.readAt) return;
    try {
      const updated = await api.markNotificationRead(notification._id);
      setNotifications((items) => items.map((item) => item._id === updated._id ? updated : item));
    } catch (failure) {
      setNotificationsError(failure.message);
    }
  }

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
            <span className="live-status" aria-live="polite" title={connected ? "Live updates connected" : "Offline — reconnecting"}>
              <span className={`status-dot ${connected ? "" : "offline"}`} />
              <span>{connected ? "Live" : "Offline"}</span>
            </span>
            <div className="notification-wrap">
              <button className="notification-trigger" onClick={() => {
                const nextOpen = !notificationsOpen;
                setNotificationsOpen(nextOpen);
                if (nextOpen) loadNotifications();
              }} aria-expanded={notificationsOpen} aria-controls="workspace-notifications" aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}>
                <Bell size={17} /><span>Notifications</span>{unreadCount > 0 && <span className="notification-count">{unreadCount > 9 ? "9+" : unreadCount}</span>}
              </button>
              {notificationsOpen && <section className="notification-panel" id="workspace-notifications" aria-label="Notifications">
                <div className="notification-heading"><strong>Notifications</strong><button className="text-button" onClick={loadNotifications} disabled={notificationsLoading}>Refresh</button></div>
                {notificationsLoading && <p className="notification-message">Loading notifications…</p>}
                {notificationsError && <p className="notification-message notification-error" role="alert">{notificationsError}</p>}
                {!notificationsLoading && !notificationsError && notifications.length === 0 && <p className="notification-message">You’re all caught up.</p>}
                {!notificationsError && <ul className="notification-list">{notifications.map((notification) => <li key={notification._id}>
                  <button className={`notification-item ${notification.readAt ? "" : "unread"}`} onClick={() => markNotificationRead(notification)}>
                    <strong>{notification.title}</strong><span>{notification.message}</span><small>{new Date(notification.createdAt).toLocaleString()}</small>
                  </button>
                </li>)}</ul>}
              </section>}
            </div>
            <div className="account-chip">
              <span className="avatar">{(user?.name || "U").slice(0, 1).toUpperCase()}</span>
              <span className="account-name">{user?.name || user?.email}</span>
              <span className="role-pill">{user?.role === "admin" ? "Admin" : "User"}</span>
            </div>
            <button className="icon-button signout" onClick={logout} title="Sign out" aria-label="Sign out"><LogOut size={18} /></button>
          </div>
        </header>
        <main className="page-content">
          {toast && (
            <div className="notice notice-info toast-notice" role="status">
              <span className="notice-symbol">i</span>
              <span><strong>{toast.title}:</strong> {toast.message}</span>
              <button className="notice-dismiss" onClick={() => setToast(null)}>Dismiss</button>
            </div>
          )}
          <Outlet />
        </main>
        <footer className="workspace-footer"><span><CircleUserRound size={14} /> Personal workspace</span><span>Workfold · Team operations</span></footer>
      </div>
    </div>
  );
}
