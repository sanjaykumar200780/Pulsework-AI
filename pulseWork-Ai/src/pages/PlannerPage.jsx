import { useState } from "react";
import { CheckSquare, FileUp, Sparkles } from "lucide-react";
import { api } from "../lib/api.js";
import { ErrorNotice } from "../components/Feedback.jsx";
import { useAuth } from "../context/useAuth.js";

const today = () => new Date().toLocaleDateString("en-CA");

export default function PlannerPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [projectTitle, setProjectTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [file, setFile] = useState(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskContext, setTaskContext] = useState("");
  const [generatedDescription, setGeneratedDescription] = useState("");
  const [plan, setPlan] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [loading, setLoading] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function generateDescription(event) {
    event.preventDefault();
    setLoading("description");
    setError("");
    setGeneratedDescription("");
    try {
      const draft = await api.describeTask({ title: taskTitle, context: taskContext });
      setGeneratedDescription(draft.description);
    } catch (failure) { setError(failure.message); } finally { setLoading(""); }
  }

  async function generatePlan(event) {
    event.preventDefault();
    setLoading("plan");
    setError("");
    setNotice("");
    setPlan(null);
    setSelected(new Set());
    try {
      const form = new FormData();
      if (projectTitle.trim()) form.set("projectTitle", projectTitle.trim());
      if (prompt.trim()) form.set("prompt", prompt.trim());
      if (file) form.set("file", file);
      const draft = await api.planProject(form);
      setPlan(draft);
      setSelected(new Set(draft.tasks.map((_, index) => index)));
    } catch (failure) { setError(failure.message); } finally { setLoading(""); }
  }

  function updateTask(index, key, value) {
    setPlan((current) => ({
      ...current,
      tasks: current.tasks.map((task, taskIndex) => taskIndex === index ? { ...task, [key]: value } : task),
    }));
  }

  function toggleTask(index) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  async function saveSelected() {
    if (!isAdmin) {
      setError("Only admins can save generated tasks.");
      return;
    }
    if (!selected.size) return;
    setLoading("save");
    setError("");
    setNotice("");
    try {
      let count = 0;
      for (const index of selected) {
        const task = plan.tasks[index];
        await api.createTask({
          title: task.title,
          description: task.description,
          status: "Pending",
          priority: task.priority || "Medium",
          dueDate: task.dueDate || today(),
        });
        count += 1;
      }
      setNotice(`${count} task${count === 1 ? "" : "s"} saved to MongoDB.`);
    } catch (failure) { setError(failure.message); } finally { setLoading(""); }
  }

  return <div className="page-stack">
    <section className="page-heading-row"><div><span className="eyebrow">FROM BIG IDEA TO CLEAR NEXT STEPS</span><h2 className="page-title">Project planner</h2><p className="page-subtitle">Generate draft work, review every detail, and save only the tasks you choose.</p></div></section>
    <ErrorNotice error={error} />
    {notice && <div className="notice notice-success" role="status">{notice}</div>}
    <section className="panel planner-card">
      <div className="planner-icon"><Sparkles size={24} /></div>
      <h3>Generate a task description</h3>
      <form className="form-stack" onSubmit={generateDescription}>
        <label className="field"><span>Task title</span><input required minLength="3" value={taskTitle} onChange={(event) => setTaskTitle(event.target.value)} /></label>
        <label className="field"><span>Context</span><textarea rows="3" value={taskContext} onChange={(event) => setTaskContext(event.target.value)} /></label>
        <button className="button button-primary" disabled={loading === "description"}>{loading === "description" ? "Generating…" : "Generate description"}</button>
      </form>
      {generatedDescription && <label className="field"><span>Generated draft</span><textarea rows="5" value={generatedDescription} onChange={(event) => setGeneratedDescription(event.target.value)} /></label>}
    </section>
    <section className="panel planner-card">
      <div className="planner-icon"><FileUp size={24} /></div>
      <h3>Generate a project plan</h3>
      <form className="form-stack" onSubmit={generatePlan}>
        <label className="field"><span>Project title</span><input value={projectTitle} onChange={(event) => setProjectTitle(event.target.value)} /></label>
        <label className="field"><span>Project brief</span><textarea rows="6" value={prompt} onChange={(event) => setPrompt(event.target.value)} placeholder="Describe goals, scope, constraints, and milestones." /></label>
        <label className="field"><span>Optional PDF brief</span><input type="file" accept="application/pdf,.pdf" onChange={(event) => setFile(event.target.files?.[0] || null)} /></label>
        <button className="button button-primary" disabled={loading === "plan"}>{loading === "plan" ? "Generating plan…" : "Generate draft plan"}</button>
      </form>
    </section>
    {plan && <section className="panel planner-card">
      <span className="eyebrow">DRAFT ONLY</span><h3>{plan.title}</h3><p>{plan.summary}</p>
      <div className="form-stack">
        {plan.tasks.map((task, index) => <article className="panel" key={`${task.title}-${index}`} style={{ padding: "16px" }}>
          <label className="checkbox-field"><input type="checkbox" checked={selected.has(index)} onChange={() => toggleTask(index)} /><span><CheckSquare size={16} /> Select task</span></label>
          <label className="field"><span>Title</span><input value={task.title} onChange={(event) => updateTask(index, "title", event.target.value)} /></label>
          <label className="field"><span>Description</span><textarea rows="4" value={task.description} onChange={(event) => updateTask(index, "description", event.target.value)} /></label>
          <div className="form-grid-three">
            <label className="field"><span>Priority</span><select value={task.priority} onChange={(event) => updateTask(index, "priority", event.target.value)}>{["Low", "Medium", "High"].map((priority) => <option key={priority}>{priority}</option>)}</select></label>
            <label className="field"><span>Due date</span><input type="date" value={task.dueDate || ""} onChange={(event) => updateTask(index, "dueDate", event.target.value)} /></label>
          </div>
        </article>)}
      </div>
      {isAdmin
        ? <div className="form-actions"><button className="button button-primary" disabled={!selected.size || loading === "save"} onClick={saveSelected}>{loading === "save" ? "Saving…" : `Save ${selected.size} selected task${selected.size === 1 ? "" : "s"}`}</button></div>
        : <p className="field-hint">Only admins can save generated tasks. Your plan remains a draft.</p>}
    </section>}
  </div>;
}
