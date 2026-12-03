import { AlertCircle, LoaderCircle } from "lucide-react";

export function Loading({ label = "Loading workspace" }) {
  return <div className="loading-state" role="status"><LoaderCircle size={20} className="spin" />{label}</div>;
}

export function ErrorNotice({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="notice notice-error" role="alert">
      <AlertCircle size={18} />
      <span>{error}</span>
      {onRetry && <button className="text-button" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export function EmptyState({ title, children, action }) {
  return (
    <div className="empty-state">
      <span className="empty-mark">W</span>
      <h3>{title}</h3>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}
