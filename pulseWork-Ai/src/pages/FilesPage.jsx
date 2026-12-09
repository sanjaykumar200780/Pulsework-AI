import { useEffect, useRef, useState } from "react";
import { Download, FileText, Files as FilesIcon, Trash2, UploadCloud } from "lucide-react";
import { api } from "../lib/api.js";
import { EmptyState, ErrorNotice, Loading } from "../components/Feedback.jsx";

function bytesLabel(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FilesPage() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [storageConfigured, setStorageConfigured] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const inputRef = useRef(null);

  async function load() {
    setLoading(true);
    setError("");
    try { setFiles(await api.files()); } catch (failure) { setError(failure.message); } finally { setLoading(false); }
    try {
      const health = await api.health();
      setStorageConfigured(health.dependencies?.cloudinary === "configured" || health.dependencies?.cloudinary === "mocked");
    } catch {
      setStorageConfigured(null);
    }
  }
  useEffect(() => { load(); }, []);

  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const data = new FormData();
    data.append("file", file);
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api.upload(data);
      setNotice(`${file.name} uploaded.`);
      await load();
    } catch (failure) { setError(failure.message); } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  async function remove(file) {
    if (!window.confirm(`Delete ${file.filename}? This removes it from the workspace.`)) return;
    try {
      await api.deleteFile(file._id);
      setFiles((items) => items.filter((item) => item.id !== file.id));
      setNotice("File deleted.");
      setError("");
    } catch (failure) { setError(failure.message); }
  }

  if (loading) return <Loading label="Loading your files" />;
  return <div className="page-stack">
    <section className="page-heading-row"><div><span className="eyebrow">SHARED WORK, IN ONE PLACE</span><h2 className="page-title">Files</h2><p className="page-subtitle">Private files are listed and downloaded through authenticated API routes.</p></div><div><input ref={inputRef} className="sr-only" type="file" onChange={upload} disabled={busy || storageConfigured === false} /><button className="button button-primary" onClick={() => inputRef.current?.click()} disabled={busy || storageConfigured === false}><UploadCloud size={17} /> {busy ? "Uploading…" : "Upload file"}</button></div></section>
    <ErrorNotice error={error} onRetry={load} />
    {notice && <div className="notice notice-success" role="status">{notice}<button className="notice-dismiss" onClick={() => setNotice("")}>Dismiss</button></div>}
    <section className="panel list-panel">
      <div className="panel-heading file-panel-heading"><div><span className="eyebrow">YOUR UPLOADS</span><h3>Workspace files <span className="tiny-count">{files.length}</span></h3></div><p className="muted-copy">Maximum upload size: 10 MB</p></div>
      {files.length ? <div className="file-list">{files.map((file) => <article className="file-row" key={file.id}>
        <span className="file-type-icon"><FileText size={20} /></span><div className="file-info"><strong>{file.filename}</strong><span>{bytesLabel(file.bytes)} <i>·</i> {file.createdAt ? new Date(file.createdAt).toLocaleDateString() : "Recently added"}</span></div>
        <div className="file-actions"><button className="icon-button" onClick={() => api.downloadFile(file.id, file.filename).catch((failure) => setError(failure.message))} aria-label={`Download ${file.filename}`} title="Download"><Download size={17} /></button><button className="icon-button danger-icon" onClick={() => remove(file)} aria-label={`Delete ${file.filename}`} title="Delete"><Trash2 size={17} /></button></div>
      </article>)}</div> : <EmptyState title="Your shared space is ready" action={<button className="button button-quiet" onClick={() => inputRef.current?.click()} disabled={busy || storageConfigured === false}><UploadCloud size={16} /> Choose a file</button>}><FilesIcon size={20} /> Upload a document to keep project materials close to the work.</EmptyState>}
    </section>
    <div className="notice notice-info"><span className="notice-symbol">i</span><span>{storageConfigured === false ? "Uploads are disabled: configure CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in the backend .env file, then restart the API." : "Files are sent to the backend’s authenticated upload endpoint. Cloudinary setup is managed by the backend, not this frontend."}</span></div>
  </div>;
}
