import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import BrandMark from "../components/BrandMark";
import Field from "../components/Field";
import { registerUser } from "../lib/api";

// Zod schema: the rules for the register form
const schema = z
  .object({
    name: z.string().min(3, "Name must be at least 3 characters"),
    email: z.email("Enter a valid email address"),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters")
      .regex(/[A-Za-z]/, "Password must contain a letter")
      .regex(/[0-9]/, "Password must contain a number"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    terms: z.boolean().refine((v) => v === true, "Please accept the terms"),
  })
  // Extra rule: both passwords must be the same
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"], // show the error under this field
  });

export default function Register({ go, onAuthenticated }) {
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  // Password strength (0 to 3) for the bar under the password box
  const password = useWatch({ control, name: "password" }) || "";
  let strength = 0;
  if (password.length >= 6) strength++;
  if (/[A-Za-z]/.test(password) && /[0-9]/.test(password)) strength++;
  if (password.length >= 10 || /[^A-Za-z0-9]/.test(password)) strength++;
  const strengthLabel = password ? ["Weak", "Medium", "Strong"][Math.max(strength - 1, 0)] : "";

  const onSubmit = async ({ name, email, password }) => {
    setSubmitError("");
    setIsSubmitting(true);
    try {
      onAuthenticated(await registerUser({ name, email, password }));
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>

  <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">

    {/* Left Half: Centered Form Card */}
    <main className="flex flex-col items-center justify-center px-page-margin py-10 bg-light-surface">
      <section style={{ maxWidth: "440px" }} className="w-full bg-light-surface-card rounded-xl border border-outline-subtle shadow-sm p-8 flex flex-col gap-5" aria-labelledby="register-heading">
        {/* Logo at the top */}
        <a href="#" className="inline-flex items-center gap-2.5 w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal rounded-sm" onClick={(e) => { e.preventDefault(); go("landing"); }}>
          <BrandMark />
          <span className="font-headline text-title-lg text-deep-teal tracking-tight">PulseWork AI</span>
        </a>

        <header className="flex flex-col gap-1">
          <h1 id="register-heading" className="font-headline text-headline-md text-deep-teal">
            Create your account
          </h1>
          <p className="font-body text-body-md text-text-muted">
            It takes less than a minute.
          </p>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
          {submitError && <p role="alert" className="font-body text-body-sm text-light-error">{submitError}</p>}
          <Field label="Full name" icon="person" placeholder="Alex Morgan" autoComplete="name" error={errors.name?.message} {...register("name")} />
          <Field label="Email address" icon="mail" type="email" placeholder="you@example.com" autoComplete="email" error={errors.email?.message} {...register("email")} />

          <div className="flex flex-col gap-1">
            <Field label="Password" icon="lock" type="password" placeholder="Create a password" autoComplete="new-password" error={errors.password?.message} {...register("password")} />

            {/* Password strength bar */}
            <div className="flex flex-col gap-1 pt-1">
              <div className="flex items-center justify-between gap-2">
                <div className="grid grid-cols-3 gap-1.5 flex-1">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className={`h-1.5 rounded-full ${i < strength ? "bg-bright-teal" : "bg-outline-subtle"}`}></div>
                  ))}
                </div>
                <span className="font-label text-label-sm text-light-primary">{strengthLabel}</span>
              </div>
              <p className="font-body text-body-sm text-text-muted">Use 6+ characters with letters and numbers</p>
            </div>
          </div>

          <Field label="Confirm password" icon="lock" type="password" placeholder="Re-enter your password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />

          <div>
            <label className="inline-flex items-start gap-2.5 cursor-pointer pt-1">
              <input type="checkbox" className="mt-0.5 w-4 h-4 rounded-sm border-outline text-light-primary focus:ring-bright-teal" {...register("terms")} />
              <span className="font-body text-body-sm text-text-muted">
                I agree to the <a href="#" className="text-light-primary hover:text-deep-teal font-label">Terms</a> and <a href="#" className="text-light-primary hover:text-deep-teal font-label">Privacy Policy</a>
              </span>
            </label>
            {errors.terms && <p className="mt-1 font-body text-body-sm text-light-error">{errors.terms.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-deep-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-150 ease-out disabled:opacity-60">
            <span>{isSubmitting ? "Creating account..." : "Create account"}</span>
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center py-0.5">
          <div className="flex-grow border-t border-outline-subtle"></div>
          <span className="shrink-0 px-3 font-body text-body-sm text-text-muted">or sign up with</span>
          <div className="flex-grow border-t border-outline-subtle"></div>
        </div>

        {/* OAuth Outlined Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-surface-card text-deep-teal border border-outline font-label text-label-md hover:bg-teal-tint hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal transition-colors duration-150">
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"></path>
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"></path>
              <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"></path>
              <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"></path>
            </svg>
            <span>Google</span>
          </button>

          <button type="button" className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-light-surface-card text-deep-teal border border-outline font-label text-label-md hover:bg-teal-tint hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal transition-colors duration-150">
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"></path>
            </svg>
            <span>GitHub</span>
          </button>
        </div>

        {/* Bottom Text */}
        <p className="text-center font-body text-body-sm text-text-muted">
          Already have an account?
          <a href="#" className="font-label text-label-md text-light-primary hover:text-deep-teal transition-colors" onClick={(e) => { e.preventDefault(); go("login"); }}>Log in</a>
        </p>
      </section>
    </main>

    {/* Right Half (hidden on mobile) */}
    <aside className="hidden lg:flex relative overflow-hidden bg-deep-teal text-on-deep-teal flex-col justify-between p-12">
      {/* Background Photo */}
      <img src="/images/team-workspace.svg" alt="" className="absolute inset-0 w-full h-full object-cover" />
      {/* Teal Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-deep-teal/95 via-deep-teal/85 to-light-primary/80" aria-hidden="true"></div>

      {/* Top Spacer / Subtle Brand Tag */}
      <div className="relative z-10 flex items-center gap-2">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-light-surface-card/15 border border-light-surface-card/25 text-mint font-label text-label-md">
          <span className="w-2 h-2 rounded-full bg-mint"></span>
          <span>PulseWork AI for Teams</span>
        </span>
      </div>

      {/* Center Headline + 3 Benefit Points */}
      <div className="relative z-10 max-w-lg flex flex-col gap-8">
        <h2 className="font-headline text-headline-lg text-on-deep-teal text-balance">
          Join thousands of teams getting more done
        </h2>

        {/* Row of 3 Benefit Points with Check Icons */}
        <div className="flex flex-wrap items-center gap-6">
          <div className="inline-flex items-center gap-2">
            <span className="material-symbols-outlined text-title-lg text-mint" aria-hidden="true">check_circle</span>
            <span className="font-label text-label-lg text-on-deep-teal">Free to start</span>
          </div>
          <div className="inline-flex items-center gap-2">
            <span className="material-symbols-outlined text-title-lg text-mint" aria-hidden="true">check_circle</span>
            <span className="font-label text-label-lg text-on-deep-teal">AI task suggestions</span>
          </div>
          <div className="inline-flex items-center gap-2">
            <span className="material-symbols-outlined text-title-lg text-mint" aria-hidden="true">check_circle</span>
            <span className="font-label text-label-lg text-on-deep-teal">Team collaboration</span>
          </div>
        </div>
      </div>

      {/* Bottom: Overlapping Profile Photos Stack + "+2,000 teams" */}
      <div className="relative z-10 flex items-center gap-4">
        <div className="flex items-center -space-x-2.5">
          <span aria-label="Maya Lin" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E4E0FF] font-label text-label-sm text-[#4B418E] ring-2 ring-deep-teal">ML</span>
          <span aria-label="Marcus Vance" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E6F0EA] font-label text-label-sm text-[#3B6C4D] ring-2 ring-deep-teal">MV</span>
          <span aria-label="Elena Morales" className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5E5DC] font-label text-label-sm text-[#8B5941] ring-2 ring-deep-teal">EM</span>
        </div>
        <div className="flex flex-col">
          <span className="font-headline text-title-md text-on-deep-teal tabular-nums">+2,000 teams</span>
          <span className="font-body text-body-sm text-teal-tint">shipping faster with PulseWork AI</span>
        </div>
      </div>
    </aside>

  </div>

  



    </>
  );
}
