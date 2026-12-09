import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, FolderKanban } from "lucide-react";
import { useAuth } from "../context/useAuth.js";
import { ErrorNotice } from "../components/Feedback.jsx";
import { loginSchema, registerSchema } from "../lib/schemas.js";

function logSubmitData(data) {
  const sanitized = Object.hasOwn(data, "password") ? { ...data, password: "********" } : data;
  console.log(JSON.stringify(sanitized, null, 2));
}

function AuthLayout({ children, register = false }) {
  return (
    <main className="auth-page">
      <aside className="auth-story">
        <Link to="/" className="brand brand-light"><span className="brand-mark"><span /></span><span className="brand-name">Workfold</span></Link>
        <div className="story-copy">
          <span className="eyebrow light-eyebrow">A calmer way to work</span>
          <h1>Good work moves<br />better together.</h1>
          <p>Bring the day into focus. Keep tasks, people, and shared work in one thoughtful space.</p>
        </div>
        <div className="story-bottom"><span><Check size={16} /> Built for teams that care about the details</span><span>01 — WORKSPACE</span></div>
        <div className="story-graphic" aria-hidden="true"><div className="graphic-orbit orbit-one" /><div className="graphic-orbit orbit-two" /><span><FolderKanban size={36} /></span></div>
      </aside>
      <section className="auth-form-wrap">
        <div className="auth-form">
          <div className="mobile-auth-brand"><span className="brand-mark"><span /></span><span className="brand-name">Workfold</span></div>
          <div className="auth-heading"><span className="eyebrow">{register ? "GET STARTED" : "WELCOME BACK"}</span>
            <h2>{register ? "Create your account" : "Sign in to your space"}</h2>
            <p>{register ? "Start organizing your work with your team." : "A little more focus for the work ahead."}</p>
          </div>
          {children}
          <div className="auth-switch">{register ? "Already have an account?" : "New to Workfold?"}{" "}
            <Link to={register ? "/login" : "/register"}>{register ? "Sign in" : "Create an account"} <ArrowRight size={14} /></Link>
          </div>
          <p className="auth-footnote">By continuing, you agree to keep your team's workspace respectful and secure.</p>
        </div>
      </section>
    </main>
  );
}

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  if (user) return <Navigate to="/" replace />;

  async function submit(data) {
    logSubmitData(data);
    setBusy(true);
    setError("");
    try {
      await login(data);
      navigate("/", { replace: true });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return <AuthLayout><form className="form-stack" onSubmit={handleSubmit(submit)} noValidate>
    <ErrorNotice error={error} />
    <label className="field"><span>Email address</span><input type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} placeholder="you@company.com" />{errors.email && <span className="field-error">{errors.email.message}</span>}</label>
    <label className="field"><span>Password</span><input type="password" autoComplete="current-password" aria-invalid={Boolean(errors.password)} {...register("password")} placeholder="Your password" />{errors.password && <span className="field-error">{errors.password.message}</span>}</label>
    <button className="button button-primary button-wide" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <ArrowRight size={17} /></button>
    <p className="inline-hint">Your session is protected by secure, HTTP-only cookies. Authentication tokens are never stored in browser storage.</p>
  </form></AuthLayout>;
}

export function RegisterPage() {
  const { user, register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  if (user) return <Navigate to="/" replace />;

  async function submit(data) {
    logSubmitData(data);
    setBusy(true);
    setError("");
    try {
      await registerAccount(data);
      navigate("/", { replace: true });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return <AuthLayout register><form className="form-stack" onSubmit={handleSubmit(submit)} noValidate>
    <ErrorNotice error={error} />
    <label className="field"><span>Full name</span><input autoComplete="name" aria-invalid={Boolean(errors.name)} {...register("name")} placeholder="Your name" />{errors.name && <span className="field-error">{errors.name.message}</span>}</label>
    <label className="field"><span>Work email</span><input type="email" autoComplete="email" aria-invalid={Boolean(errors.email)} {...register("email")} placeholder="you@company.com" />{errors.email && <span className="field-error">{errors.email.message}</span>}</label>
    <label className="field"><span>Password</span><input type="password" autoComplete="new-password" aria-invalid={Boolean(errors.password)} {...register("password")} placeholder="At least 10 characters" />{errors.password && <span className="field-error">{errors.password.message}</span>}</label>
    <p className="inline-hint">New accounts receive the standard user role. An administrator can change account roles.</p>
    <button className="button button-primary button-wide" disabled={busy}>{busy ? "Creating account…" : "Create account"} <ArrowRight size={17} /></button>
  </form></AuthLayout>;
}
