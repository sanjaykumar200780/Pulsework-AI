import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import Field from "../components/Field";

// Zod schema: the rules for the login form
const schema = z.object({
  email: z.email("Enter a valid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .regex(/[A-Za-z]/, "Password must contain a letter")
    .regex(/[0-9]/, "Password must contain a number"),
  remember: z.boolean().optional(),
});

export default function Login({ go }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema) });

  // Runs only when every rule is passed
  const onSubmit = (data) => {
    console.log(JSON.stringify(data, null, 2));
  };

  return (
    <>

  <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">

    {/* Left Half (hidden on mobile) */}
    <aside className="hidden lg:flex relative overflow-hidden bg-deep-teal text-on-deep-teal flex-col justify-between p-12">
      {/* Background Photo */}
      <img src="https://lh3.googleusercontent.com/aida/ALJJyrAFEzOFT8Fk4JayA7eo08vl7eAm_7smiMLTreAQ9dbAlq3wr0gsR-HoHj4JKR1iz9hemAUf3ZQPhkfrNnYHx1STJS_ic2PJfTiUZtI8RgN7sjtG_F8usb0-H7eerJW_jtL_D6-_Em4G1imBtDb11bxRVGYpdJz3fPqXCL0-PkuKJIkJPnltDU6uVxJfc2RnXHGKEOIXdAe0IuN6Kuv7BLnyWtpOV01jqs4e8gIG8rjhpfZD2kXXV06PimvHeBI" alt="Focused professional working on a laptop in a bright modern office" className="absolute inset-0 w-full h-full object-cover" />
      {/* Deep Teal Gradient Overlay (#0F3D3E to #0F766E) */}
      <div className="absolute inset-0 bg-gradient-to-br from-deep-teal/95 via-deep-teal/85 to-light-primary/80" aria-hidden="true"></div>

      {/* Top: White Brand Logo */}
      <div className="relative z-10 flex flex-col gap-10">
        <a href="#" className="inline-flex items-center gap-2.5 w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint rounded-sm" onClick={(e) => { e.preventDefault(); go("landing"); }}>
          <span className="relative flex items-center justify-center w-9 h-9 rounded-md bg-light-surface-card/15 border border-light-surface-card/25 text-mint">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12h4l2.5-6 4 12 2.5-6H21"></path>
            </svg>
            <span role="status" aria-label="Live pulse" className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-mint ring-2 ring-deep-teal"></span>
          </span>
          <span className="font-headline text-title-lg text-on-deep-teal tracking-tight">PulseWork AI</span>
        </a>

        <div className="max-w-md flex flex-col gap-4 pt-6">
          <h1 className="font-headline text-headline-lg text-on-deep-teal text-balance">
            Welcome back to your workspace
          </h1>
          <p className="font-body text-body-lg text-teal-tint text-pretty">
            Pick up right where your team left off with AI-prioritized tasks and live sprint clarity.
          </p>
        </div>
      </div>

      {/* Bottom: Glass-style Testimonial Card */}
      <div className="relative z-10 max-w-md">
        <div className="rounded-xl bg-light-surface-card/10 backdrop-blur-md border border-light-surface-card/20 p-6 shadow-xl flex flex-col gap-4">
          <p className="font-body text-body-md text-on-deep-teal text-pretty">
            &#34;Our product and engineering leads start every morning in PulseWork AI. Nothing slips through the cracks.&#34;
          </p>
          <div className="flex items-center gap-3">
            <div role="img" aria-label="Maya Lin" className="w-10 h-10 rounded-full overflow-hidden border border-light-surface-card/40 shrink-0">
              <img src="https://lh3.googleusercontent.com/aida/ALJJyrCtIZ14baJSEZEPyk97Va83I-Yxzi42IT41QZdjMPA7zvoEeG7sAZjFkcfssfdt5xP_wJV3bZhS6K7zEHn1hGTAWhGYu5SVM56U2Mtn6WKfkPLvQJ0ZgssEJRoKOPXcwOVfTrcfJJB_zhEcG12nHb7cNusvHluek8YKJhpmuT7nHmCEFSQQXplSuqp2UZiml_0SKrISpfUji5J_tmkYfkFgqs_gxo7LYhAJLyjV0BLpyyuqrDx0lF9SqwCr" alt="Maya Lin headshot" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="font-body text-title-md text-on-deep-teal">Maya Lin</p>
              <p className="font-body text-body-sm text-teal-tint">VP of Product, Northstar</p>
            </div>
          </div>
        </div>
      </div>
    </aside>

    {/* Right Half: Centered Form Card + Error State Reference */}
    <main className="flex flex-col items-center justify-center px-page-margin py-12 gap-8 bg-light-surface">

      {/* Mobile Brand Header (visible only below lg) */}
      <a href="#" className="lg:hidden inline-flex items-center gap-2.5" onClick={(e) => { e.preventDefault(); go("landing"); }}>
        <span className="relative flex items-center justify-center w-9 h-9 rounded-md bg-deep-teal text-mint shadow-sm">
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 12h4l2.5-6 4 12 2.5-6H21"></path>
          </svg>
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-bright-teal ring-2 ring-light-surface"></span>
        </span>
        <span className="font-headline text-title-lg text-deep-teal">PulseWork AI</span>
      </a>

      {/* Main Login Form Card (max-width: 420px) */}
      <section style={{ maxWidth: "420px" }} className="w-full bg-light-surface-card rounded-xl border border-outline-subtle shadow-sm p-8 flex flex-col gap-6" aria-labelledby="login-heading">
        <header className="flex flex-col gap-1.5">
          <h2 id="login-heading" className="font-headline text-headline-md text-deep-teal">
            Welcome back
          </h2>
          <p className="font-body text-body-md text-text-muted">
            Log in to continue to PulseWork AI.
          </p>
        </header>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
          <Field label="Email address" icon="mail" type="email" placeholder="you@example.com" autoComplete="email" error={errors.email?.message} {...register("email")} />
          <Field label="Password" icon="lock" type="password" placeholder="Enter your password" autoComplete="current-password" error={errors.password?.message} {...register("password")} />

          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded-sm border-outline text-light-primary focus:ring-bright-teal" {...register("remember")} />
              <span className="font-body text-body-sm text-light-on-surface">Remember me</span>
            </label>
            <a href="#" className="font-label text-label-md text-light-primary hover:text-deep-teal transition-colors">Forgot password?</a>
          </div>

          <button type="submit" className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-deep-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-150 ease-out">
            <span>Log in</span>
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-outline-subtle"></div>
          <span className="shrink-0 px-3 font-body text-body-sm text-text-muted">or continue with</span>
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
          New to PulseWork AI?
          <a href="#" className="font-label text-label-md text-light-primary hover:text-deep-teal transition-colors" onClick={(e) => { e.preventDefault(); go("register"); }}>Create an account</a>
        </p>
      </section>

      </main>
  </div>

  



    </>
  );
}
