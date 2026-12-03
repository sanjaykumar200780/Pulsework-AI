import { useCallback, useEffect, useState } from "react";
import { deleteFile, downloadFile, getFiles, uploadFile } from "../lib/api";

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Files({ go }) {
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadFiles = useCallback(async () => {
    try {
      setFiles(await getFiles());
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    getFiles()
      .then((items) => {
        if (cancelled) return;
        setFiles(items);
        setError("");
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!selectedFile) return;
    setBusy(true);
    setError("");
    try {
      await uploadFile(selectedFile);
      setSelectedFile(null);
      event.target.reset();
      await loadFiles();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDownload = async (file) => {
    setError("");
    try {
      await downloadFile(file._id, file.filename);
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const handleDelete = async (file) => {
    if (!window.confirm(`Delete ${file.filename}?`)) return;
    setError("");
    try {
      await deleteFile(file._id);
      await loadFiles();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <main className="min-h-screen bg-light-surface p-5 lg:p-8">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        <header>
          <button type="button" className="font-label text-light-primary" onClick={() => go("dashboard")}>← Dashboard</button>
          <h1 className="mt-2 font-headline text-headline-lg text-deep-teal">Files</h1>
          <p className="font-body text-body-md text-text-muted">Upload and manage your workspace files.</p>
        </header>

        {error && <p role="alert" className="rounded-md border border-light-error p-4 text-light-error">{error}</p>}

        <form onSubmit={handleUpload} className="flex flex-wrap items-end gap-4 rounded-xl border border-outline-subtle bg-light-surface-card p-6 shadow-sm">
          <label className="flex min-w-0 flex-1 flex-col gap-2 font-label text-label-md text-deep-teal">
            Choose a file (up to 10 MB)
            <input
              type="file"
              required
              onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
              className="rounded-md border border-outline bg-light-surface px-3 py-2 font-body text-body-sm"
            />
          </label>
          <button disabled={busy || !selectedFile} className="rounded-md bg-light-primary px-5 py-2.5 font-label text-light-on-primary disabled:opacity-60">
            {busy ? "Uploading..." : "Upload"}
          </button>
        </form>

        <section className="overflow-hidden rounded-xl border border-outline-subtle bg-light-surface-card shadow-sm">
          <h2 className="border-b border-outline-subtle px-6 py-5 font-headline text-title-lg text-deep-teal">Your uploads</h2>
          <div className="divide-y divide-outline-subtle">
            {!loading && files.length === 0 && <p className="px-6 py-10 text-center text-text-muted">No files uploaded yet.</p>}
            {files.map((file) => (
              <article key={file._id} className="flex flex-wrap items-center justify-between gap-4 px-6 py-4">
                <div className="min-w-0">
                  <h3 className="truncate font-label text-label-md text-deep-teal">{file.filename}</h3>
                  <p className="font-body text-body-sm text-text-muted">{formatSize(file.bytes)} · {new Date(file.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex gap-4">
                  <button type="button" className="font-label text-light-primary" onClick={() => handleDownload(file)}>Download</button>
                  <button type="button" className="font-label text-light-error" onClick={() => handleDelete(file)}>Delete</button>
                </div>
              </article>
            ))}
            {loading && <p className="px-6 py-10 text-center text-text-muted">Loading files...</p>}
          </div>
        </section>
      </div>
    </main>
  );
}
