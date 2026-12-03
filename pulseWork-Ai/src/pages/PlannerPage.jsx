import { FileUp, Sparkles } from "lucide-react";

export default function PlannerPage() {
  return <div className="page-stack narrow-page">
    <section className="page-heading-row"><div><span className="eyebrow">FROM BIG IDEA TO CLEAR NEXT STEPS</span><h2 className="page-title">Project planner</h2><p className="page-subtitle">Turn a project brief into a draft plan your team can refine.</p></div></section>
    <section className="panel planner-card">
      <div className="planner-icon"><Sparkles size={24} /></div>
      <span className="eyebrow">AI PLANNING</span>
      <h3>AI planning isn’t available yet</h3>
      <p>The documented backend has no AI routes for drafting task descriptions, generating project plans, or extracting PDF text. No generated tasks will be saved automatically.</p>
      <div className="planner-capabilities"><span><FileUp size={16} /> PDF brief input</span><span><Sparkles size={16} /> Draft-only task plans</span></div>
      <div className="notice notice-info"><span className="notice-symbol">i</span><span>When an AI endpoint is added to the backend, this page can send the brief for processing and let you select tasks before saving.</span></div>
    </section>
  </div>;
}
