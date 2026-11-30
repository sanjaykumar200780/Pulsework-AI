import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Field from "../components/Field";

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

export default function Register({ go }) {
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

  const onSubmit = (data) => {
    console.log(JSON.stringify(data, null, 2));
  };

  return (
    <>

  <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">

    {/* Left Half: Centered Form Card */}
    <main className="flex flex-col items-center justify-center px-page-margin py-10 bg-light-surface">
      <section style={{ maxWidth: "440px" }} className="w-full bg-light-surface-card rounded-xl border border-outline-subtle shadow-sm p-8 flex flex-col gap-5" aria-labelledby="register-heading">
        {/* Logo at the top */}
        <a href="#" className="inline-flex items-center gap-2.5 w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal rounded-sm" onClick={(e) => { e.preventDefault(); go("landing"); }}>
          <span className="relative flex items-center justify-center w-9 h-9 rounded-md bg-deep-teal text-mint shadow-sm">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12h4l2.5-6 4 12 2.5-6H21"></path>
            </svg>
            <span role="status" aria-label="Live pulse" className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-bright-teal ring-2 ring-light-surface-card"></span>
          </span>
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

          <button type="submit" className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-deep-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-150 ease-out">
            <span>Create account</span>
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
      <img src="https://lh3.googleusercontent.com/aida/ALJJyrChcMOIfMnSVZox-orThP1qkw3bAj3Yigf98vgQ6aY5LRySYOXQvVAoPebSWbkOHVeJ-PXBzeJlrS0Td0_W7BOehxU_40GtxqYj_iOwhK0EtxkUAfsTTxzh5rdOoVjpWfFVK2BzKfSBJSGsTXOIOSBzgKIUZzu9BItR8bDAFv_Kjtdpet7jDX18krjOUZ90uCTVPE0ev58msWNc1fDDFWh4XOHqWfO9Rk8vr8IgGvHyiYJpGr2apzdqf0UMTQMEryNLEGr1" alt="Diverse team celebrating around a table with laptops in a bright modern office" className="absolute inset-0 w-full h-full object-cover" />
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
          <img src="https://lh3.googleusercontent.com/aida/ALJJyrCtIZ14baJSEZEPyk97Va83I-Yxzi42IT41QZdjMPA7zvoEeG7sAZjFkcfssfdt5xP_wJV3bZhS6K7zEHn1hGTAWhGYu5SVM56U2Mtn6WKfkPLvQJ0ZgssEJRoKOPXcwOVfTrcfJJB_zhEcG12nHb7cNusvHluek8YKJhpmuT7nHmCEFSQQXplSuqp2UZiml_0SKrISpfUji5J_tmkYfkFgqs_gxo7LYhAJLyjV0BLpyyuqrDx0lF9SqwCr" alt="Team member" className="w-10 h-10 rounded-full object-cover ring-2 ring-deep-teal" />
          <img src="https://lh3.googleusercontent.com/aida/ALJJyrBs0JFmyETYxnoKa17frPMXR5mrvGT8ritCQ0iPo0GyVAxHJCR-0YRhDVUgUe-_A4IPzuHuXR4dZHuqda_dVnVb0b30WSatYIvg55yaQjSpa8E1z2yq3wNXJfD42LFTZh7Jl605gJUGGlyp7YN03NJZbHIQYM9DbtEdHIN92u5ka_gn3r18PEvJ11aY9fDZgGJE_wUd-nLZYaBVBkerAH16VPDJT0OIKUVqTh30yrBenOgYSHgcHzzdx-O-t30" alt="Team member" className="w-10 h-10 rounded-full object-cover ring-2 ring-deep-teal" />
          <img src="https://lh3.googleusercontent.com/aida/ALJJyrAQ84YInYo4_FZxnqBZXKYZHa-_0wQzq0kP2kYqEiacqdRDDwZuJV_KQdIgZrZaEcgpqy-tX5-SNsvy7nBfnRiShset1fbqNQ3aRRUso5g15FRaOoqrwWu9DKnIhSSMjUSYpWyBKbyy2JbcHVepWha4vcJt0lfIC8IPopV5kj1sirlKEEH_68dbAwaKYO_lYZjIsKseXwxBZLXgcjWfij0B_qWDn_VWkKBheSoi-FkOvr1NbxHxe0kDCUjp2g" alt="Team member" className="w-10 h-10 rounded-full object-cover ring-2 ring-deep-teal" />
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
