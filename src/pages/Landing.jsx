import { useState } from "react";

export default function Landing({ go }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>

  <div className="min-h-screen flex flex-col">

    {/* 1. Sticky Navbar */}
    <header className="sticky top-0 z-50 bg-light-surface/95 backdrop-blur-md border-b border-outline-subtle">
      <div className="max-w-7xl mx-auto px-page-margin h-20 flex items-center justify-between gap-gutter-lg">
        {/* Brand Logo */}
        <a href="#" className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal rounded-sm" onClick={(e) => { e.preventDefault(); go("landing"); }}>
          <span className="relative flex items-center justify-center w-9 h-9 rounded-md bg-deep-teal text-mint shadow-sm">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12h4l2.5-6 4 12 2.5-6H21"></path>
            </svg>
            <span role="status" aria-label="Live pulse" className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-bright-teal ring-2 ring-light-surface"></span>
          </span>
          <span className="font-headline text-title-lg text-deep-teal tracking-tight">PulseWork AI</span>
        </a>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-gutter-xl" aria-label="Primary navigation">
          <a href="#features" className="font-label text-label-lg text-text-muted hover:text-deep-teal transition-colors duration-150 ease-out">Features</a>
          <a href="#how-it-works" className="font-label text-label-lg text-text-muted hover:text-deep-teal transition-colors duration-150 ease-out">How it works</a>
          <a href="#pricing" className="font-label text-label-lg text-text-muted hover:text-deep-teal transition-colors duration-150 ease-out">Pricing</a>
          <a href="#contact" className="font-label text-label-lg text-text-muted hover:text-deep-teal transition-colors duration-150 ease-out">Contact</a>
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-gutter-sm shrink-0">
          {/* COMPONENT: button-tertiary */}
          <button type="button" className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md text-light-on-surface font-label text-label-lg hover:bg-light-surface-subtle hover:text-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal transition-colors duration-150 ease-out" onClick={() => go("login")}>
            <span>Log in</span>
          </button>

          {/* COMPONENT: button-primary */}
          <button type="button" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-deep-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-150 ease-out" onClick={() => go("register")}>
            <span>Get Started</span>
          </button>
        </div>

        {/* Mobile Menu Button */}
        <button onClick={() => setMenuOpen(!menuOpen)} id="mobile-menu-toggle" type="button" aria-label="Toggle navigation menu" aria-expanded="false" className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-card border border-outline-subtle text-light-on-surface hover:bg-teal-tint hover:text-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal transition-colors duration-150 ease-out">
          <span className="material-symbols-outlined text-title-lg">menu</span>
        </button>
      </div>

      {/* Mobile Drawer */}
      <div id="mobile-menu" className={(menuOpen ? "block" : "hidden") + " md:hidden border-t border-outline-subtle bg-light-surface-card px-page-margin py-gutter-lg"}>
        <nav className="flex flex-col gap-gutter-md" aria-label="Mobile navigation">
          <a href="#features" className="font-label text-label-lg text-text-muted hover:text-deep-teal py-1">Features</a>
          <a href="#how-it-works" className="font-label text-label-lg text-text-muted hover:text-deep-teal py-1">How it works</a>
          <a href="#pricing" className="font-label text-label-lg text-text-muted hover:text-deep-teal py-1">Pricing</a>
          <a href="#contact" className="font-label text-label-lg text-text-muted hover:text-deep-teal py-1">Contact</a>
          <div className="pt-gutter-sm border-t border-outline-subtle flex flex-col gap-gutter-sm">
            <button type="button" className="w-full py-2.5 rounded-md text-light-on-surface font-label text-label-lg hover:bg-light-surface-subtle" onClick={() => go("login")}>Log in</button>
            <button type="button" className="w-full py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg" onClick={() => go("register")}>Get Started</button>
          </div>
        </nav>
      </div>
    </header>

    <main className="flex-1">

      {/* 2. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-20 lg:pb-24">
        <div className="relative max-w-7xl mx-auto px-page-margin grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 flex flex-col items-start gap-gutter-lg">
            {/* COMPONENT: badge-status */}
            <span role="status" className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-tint text-on-teal-tint border border-outline-subtle font-label text-label-md">
              <span className="w-2 h-2 rounded-full bg-bright-teal"></span>
              <span>AI-Powered Task &amp; Team Platform</span>
            </span>

            {/* COMPONENT: typography-display */}
            <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-deep-teal text-balance">
              Keep your work moving, every day.
            </h1>

            {/* COMPONENT: typography-body */}
            <p className="font-body text-body-lg text-text-muted text-pretty max-w-xl">
              Plan tasks, track progress and let AI handle the boring parts.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-2">
              {/* COMPONENT: button-primary */}
              <button type="button" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-deep-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal focus-visible:ring-offset-2 active:scale-[0.99] transition-colors duration-150 ease-out" onClick={() => go("register")}>
                <span>Get Started Free</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
              </button>

              {/* COMPONENT: button-with-icon */}
              <button type="button" className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-light-surface-card text-deep-teal border border-outline font-label text-label-lg hover:bg-teal-tint hover:border-light-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal transition-colors duration-150 ease-out" onClick={() => go("login")}>
                <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">play_circle</span>
                <span>Watch Demo</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-lg pt-2 text-deep-teal">
              <div className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">check_circle</span>
                <span className="font-body text-body-sm">Free 14-day team trial</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">check_circle</span>
                <span className="font-body text-body-sm">No credit card required</span>
              </div>
            </div>
          </div>

          {/* Right Photo + Floating Dashboard Card */}
          <div className="lg:col-span-6 relative pb-10 sm:pb-8 lg:pl-4">
            {/* Abstract teal gradient shape behind photo */}
            <div className="pointer-events-none absolute -top-8 -right-8 w-80 h-80 rounded-full bg-gradient-to-br from-mint-tint/70 to-teal-tint/40 blur-3xl" aria-hidden="true"></div>

            <div className="relative rounded-xl overflow-hidden shadow-xl border border-outline-subtle bg-light-surface-card">
              <img src="https://lh3.googleusercontent.com/aida/ALJJyrD2fC6A4fpBioeqECARfaptbaj502omMOeyaFXWZ7i_hkFpcorPHY9HZVzKocj8bg-pYRBB3xBC6vsQd9vIIqE29XaV8XFdYyPJUm7gsEGRBsJXKSot3GYMMAZLRTWg8Rz-RVSHTzchyd8ol_4y2tthw_22LeYl0B4_ZPbDxhkVYkJxbk5IAAg8ptws3iAbwiR_e8j3Wik-HihsDe50_7R9OYlVOvoTBhPa-RWxKJ7yF7PVc-7Iv0wFc1CO" alt="Smiling team collaborating around laptops in a bright modern office" className="w-full h-80 sm:h-96 lg:h-[440px] object-cover" />
            </div>

            {/* Floating Dashboard Card */}
            <div className="relative sm:absolute sm:bottom-0 sm:left-0 lg:-left-6 mt-4 sm:mt-0 w-full sm:w-80 bg-light-surface-card rounded-lg border border-outline-subtle shadow-2xl p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-md bg-teal-tint text-light-primary flex items-center justify-center">
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">task_alt</span>
                  </span>
                  <span className="font-label text-label-md text-deep-teal">Daily Pulse</span>
                </div>
                <span className="font-label text-label-sm px-2.5 py-0.5 rounded-full bg-mint-tint text-on-mint-tint tabular-nums">+18%</span>
              </div>

              <div>
                <p className="font-headline text-title-md text-deep-teal tabular-nums">12 tasks completed today</p>
                <p className="font-body text-body-sm text-text-muted">AI auto-sorted 4 priority blockers</p>
              </div>

              {/* Small Progress Chart */}
              <div className="pt-1">
                <div className="flex items-end justify-between gap-2 h-14 px-1" aria-hidden="true">
                  <div className="w-full bg-teal-tint rounded-sm h-5"></div>
                  <div className="w-full bg-teal-tint rounded-sm h-8"></div>
                  <div className="w-full bg-mint rounded-sm h-7"></div>
                  <div className="w-full bg-mint rounded-sm h-10"></div>
                  <div className="w-full bg-bright-teal rounded-sm h-9"></div>
                  <div className="w-full bg-light-primary rounded-sm h-12"></div>
                  <div className="w-full bg-deep-teal rounded-sm h-14"></div>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-outline-subtle mt-2">
                  <span className="font-label text-label-sm text-text-muted tabular-nums">Mon</span>
                  <span className="font-label text-label-sm text-text-muted tabular-nums">Wed</span>
                  <span className="font-label text-label-sm text-deep-teal tabular-nums">Today</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Trusted-by Strip */}
      <section className="border-y border-outline-subtle bg-light-surface-card py-10">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col items-center gap-gutter-lg">
          <p className="font-label text-label-md text-text-muted uppercase tracking-wider text-center">
            Trusted by fast-moving teams at over 2,400 companies
          </p>
          <div className="w-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-gutter-lg items-center justify-items-center text-text-muted">
            {/* Logo 1: Northstar */}
            <div className="flex items-center gap-2">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4L12 2z"></path></svg>
              <span className="font-headline text-title-md">Northstar</span>
            </div>
            {/* Logo 2: Veloce */}
            <div className="flex items-center gap-2">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 5l8 14L20 5h-3.5L12 13.2 7.5 5H4z"></path></svg>
              <span className="font-headline text-title-md">Veloce</span>
            </div>
            {/* Logo 3: Kinetix */}
            <div className="flex items-center gap-2">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2"></rect><rect x="13" y="13" width="8" height="8" rx="2"></rect><circle cx="17" cy="7" r="4"></circle></svg>
              <span className="font-headline text-title-md">Kinetix</span>
            </div>
            {/* Logo 4: AetherLabs */}
            <div className="flex items-center gap-2">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3L2 20h20L12 3zm0 5.5L16.8 17H7.2L12 8.5z"></path></svg>
              <span className="font-headline text-title-md">AetherLabs</span>
            </div>
            {/* Logo 5: Brightpath */}
            <div className="col-span-2 sm:col-span-1 flex items-center gap-2">
              <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="8" cy="12" r="5"></circle><circle cx="16" cy="12" r="5" fillOpacity="0.5"></circle></svg>
              <span className="font-headline text-title-md">Brightpath</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Features Section */}
      <section id="features" className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-12">
          <div className="max-w-2xl flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-primary">Capabilities</span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-deep-teal text-balance">
              Built to take busywork off your plate
            </h2>
            <p className="font-body text-body-lg text-text-muted text-pretty">
              Every feature is designed to keep projects clear, deadlines realistic, and teammates in sync.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {/* Feature 1 */}
            <article className="h-full bg-light-surface-card text-light-on-surface-card rounded-lg border border-outline-subtle p-6 shadow-sm hover:shadow-md hover:border-bright-teal/50 transition-all duration-200 ease-card-lift flex flex-col gap-3">
              <div className="w-11 h-11 rounded-md bg-teal-tint text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">auto_awesome</span>
              </div>
              <h3 className="font-headline text-title-lg text-deep-teal">Smart task creation</h3>
              <p className="font-body text-body-md text-text-muted text-pretty">Turn rough notes or meeting summaries into structured tasks in seconds.</p>
            </article>

            {/* Feature 2 */}
            <article className="h-full bg-light-surface-card text-light-on-surface-card rounded-lg border border-outline-subtle p-6 shadow-sm hover:shadow-md hover:border-bright-teal/50 transition-all duration-200 ease-card-lift flex flex-col gap-3">
              <div className="w-11 h-11 rounded-md bg-teal-tint text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">bolt</span>
              </div>
              <h3 className="font-headline text-title-lg text-deep-teal">AI priority suggestions</h3>
              <p className="font-body text-body-md text-text-muted text-pretty">Surface urgent blockers automatically based on dependencies and team load.</p>
            </article>

            {/* Feature 3 */}
            <article className="h-full bg-light-surface-card text-light-on-surface-card rounded-lg border border-outline-subtle p-6 shadow-sm hover:shadow-md hover:border-bright-teal/50 transition-all duration-200 ease-card-lift flex flex-col gap-3">
              <div className="w-11 h-11 rounded-md bg-teal-tint text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">group_add</span>
              </div>
              <h3 className="font-headline text-title-lg text-deep-teal">Team assignment</h3>
              <p className="font-body text-body-md text-text-muted text-pretty">Match each deliverable to the right owner with balanced workload visibility.</p>
            </article>

            {/* Feature 4 */}
            <article className="h-full bg-light-surface-card text-light-on-surface-card rounded-lg border border-outline-subtle p-6 shadow-sm hover:shadow-md hover:border-bright-teal/50 transition-all duration-200 ease-card-lift flex flex-col gap-3">
              <div className="w-11 h-11 rounded-md bg-teal-tint text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">event_upcoming</span>
              </div>
              <h3 className="font-headline text-title-lg text-deep-teal">Due date reminders</h3>
              <p className="font-body text-body-md text-text-muted text-pretty">Send timely, quiet nudges before deadlines slip without noisy notifications.</p>
            </article>

            {/* Feature 5 */}
            <article className="h-full bg-light-surface-card text-light-on-surface-card rounded-lg border border-outline-subtle p-6 shadow-sm hover:shadow-md hover:border-bright-teal/50 transition-all duration-200 ease-card-lift flex flex-col gap-3">
              <div className="w-11 h-11 rounded-md bg-teal-tint text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">monitoring</span>
              </div>
              <h3 className="font-headline text-title-lg text-deep-teal">Progress dashboard</h3>
              <p className="font-body text-body-md text-text-muted text-pretty">Track sprint velocity, completed milestones, and team momentum at a glance.</p>
            </article>

            {/* Feature 6 */}
            <article className="h-full bg-light-surface-card text-light-on-surface-card rounded-lg border border-outline-subtle p-6 shadow-sm hover:shadow-md hover:border-bright-teal/50 transition-all duration-200 ease-card-lift flex flex-col gap-3">
              <div className="w-11 h-11 rounded-md bg-teal-tint text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">verified_user</span>
              </div>
              <h3 className="font-headline text-title-lg text-deep-teal">Secure login</h3>
              <p className="font-body text-body-md text-text-muted text-pretty">Protect workspace data with SSO, two-factor authentication, and role controls.</p>
            </article>
          </div>
        </div>
      </section>

      {/* 5. How It Works Section */}
      <section id="how-it-works" className="bg-light-surface-card border-y border-outline-subtle py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-12">
          <div className="max-w-2xl flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-primary">How it works</span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-deep-teal text-balance">
              From rough idea to shipped work in three steps
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-xl items-stretch">
            {/* Step 1 */}
            <article className="h-full bg-light-surface rounded-xl border border-outline-subtle overflow-hidden flex flex-col">
              <div className="h-56 overflow-hidden bg-teal-tint">
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrCE7ngmt7EcjuHtaAF-_cgwqG9a9JcOWpUzovWmXgglAxH-xS0XAy-NdE4htxed3b4qnNpP_Z_kS1b_krKv1T9JqSMVeSCwe1Ot4GJjnx44hiKzb7Mz5ckp9tL4MU6z5CYRBWLnFpt7ZIStz-oX1Uhm5tGuQPPsm8VmyNxuPsSyetsIdhWztW32Kc7dpJPN53vToIeO6DvuMnuKlQO6Hw8wplM50RsPpaBzUkfG2PaWk6sOQ1SLfPQDUfmZ" alt="Product manager creating a task on a laptop in a bright office" className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex flex-col gap-3 flex-1">
                <span className="self-start font-label text-label-sm px-3 py-1 rounded-full bg-teal-tint text-on-teal-tint tabular-nums">STEP 01</span>
                <h3 className="font-headline text-title-lg text-deep-teal">Create a task</h3>
                <p className="font-body text-body-md text-text-muted text-pretty">
                  Type a plain-language goal or paste meeting notes. PulseWork AI drafts subtasks, estimates effort, and suggests due dates.
                </p>
              </div>
            </article>

            {/* Step 2 */}
            <article className="h-full bg-light-surface rounded-xl border border-outline-subtle overflow-hidden flex flex-col">
              <div className="h-56 overflow-hidden bg-teal-tint">
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrDcLNH_pQzKFNLlGEFV67nbA51af4sqsNfqGsth3QTgyKJQsvqkiyfkJUoID3zi5E9rPhvBf4qqz9ZSWnlxgbPbjSdN1fryH_mDNVSaYh2WqWi70AmS7cajxGbdE5RMWvl9RpduK1f5AGw8btfW-BDGbfCa6Sq1oekXwBajZsOcYTFy8znmfIr07fcziVr2d57J0ZZevTJozxEsvBhr4IcGp2IueTHuHy2bKCPDfOZvirNf_1lflowC3o-p" alt="Two colleagues organizing tasks beside a glass whiteboard with sticky notes" className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex flex-col gap-3 flex-1">
                <span className="self-start font-label text-label-sm px-3 py-1 rounded-full bg-teal-tint text-on-teal-tint tabular-nums">STEP 02</span>
                <h3 className="font-headline text-title-lg text-deep-teal">Assign your team</h3>
                <p className="font-body text-body-md text-text-muted text-pretty">
                  Route tasks to teammates with open capacity, group related work into shared milestones, and keep ownership crystal clear.
                </p>
              </div>
            </article>

            {/* Step 3 */}
            <article className="h-full bg-light-surface rounded-xl border border-outline-subtle overflow-hidden flex flex-col">
              <div className="h-56 overflow-hidden bg-teal-tint">
                <img src="https://lh3.googleusercontent.com/aida/ALJJyrC1Z2ENnUqRIHrTkde-oulh1w4sjoPT7Ikw1mmXCxBMORLpI8PLe2IChKUhdBgshFIUim0TUa2bCMnY2yUkS-fRWBXoN4c6ve5ahESTxtGHizrVhjCR9sVqsBN0OBFHEz8Yh76KjGqukWgYy8bYwewekjYfp4scWusv2i_PDeDrMD3aQkeHN3JqN2tJno0VMffeMXW-SVwYHIbgDveZOTyLZB9Q26E4tpI354t7ncUu7GapC6u_lPkZpcdALty1" alt="Team lead reviewing live progress charts on a laptop in a conference room" className="w-full h-full object-cover" />
              </div>
              <div className="p-6 flex flex-col gap-3 flex-1">
                <span className="self-start font-label text-label-sm px-3 py-1 rounded-full bg-teal-tint text-on-teal-tint tabular-nums">STEP 03</span>
                <h3 className="font-headline text-title-lg text-deep-teal">Track progress</h3>
                <p className="font-body text-body-md text-text-muted text-pretty">
                  Watch daily completions roll into your live dashboard, spot bottlenecks early, and share automatic status digests.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 6. Testimonials Section */}
      <section id="pricing" className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-page-margin flex flex-col gap-12">
          <div className="max-w-2xl flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-primary">Customer stories</span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-deep-teal text-balance">
              Teams ship calmer and faster with PulseWork AI
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {/* Testimonial 1 */}
            <article className="h-full bg-light-surface-card text-light-on-surface-card rounded-xl border border-outline-subtle p-6 shadow-sm flex flex-col justify-between gap-6">
              <p className="font-body text-body-md text-light-on-surface text-pretty">
                &#34;PulseWork AI cut our Monday planning in half. Everyone knows what matters today without digging through three different tools.&#34;
              </p>
              <footer className="flex items-center gap-3 pt-4 border-t border-outline-subtle">
                <div role="img" aria-label="Maya Lin" className="w-12 h-12 rounded-full overflow-hidden border border-outline-subtle bg-teal-tint shrink-0">
                  <img src="https://lh3.googleusercontent.com/aida/ALJJyrCtIZ14baJSEZEPyk97Va83I-Yxzi42IT41QZdjMPA7zvoEeG7sAZjFkcfssfdt5xP_wJV3bZhS6K7zEHn1hGTAWhGYu5SVM56U2Mtn6WKfkPLvQJ0ZgssEJRoKOPXcwOVfTrcfJJB_zhEcG12nHb7cNusvHluek8YKJhpmuT7nHmCEFSQQXplSuqp2UZiml_0SKrISpfUji5J_tmkYfkFgqs_gxo7LYhAJLyjV0BLpyyuqrDx0lF9SqwCr" alt="Maya Lin headshot" className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-body text-title-md text-deep-teal">Maya Lin</p>
                  <p className="font-body text-body-sm text-text-muted">VP of Product, Northstar</p>
                </div>
              </footer>
            </article>

            {/* Testimonial 2 */}
            <article className="h-full bg-light-surface-card text-light-on-surface-card rounded-xl border border-outline-subtle p-6 shadow-sm flex flex-col justify-between gap-6">
              <p className="font-body text-body-md text-light-on-surface text-pretty">
                &#34;The AI priority suggestions caught two launch blockers days before our release window. It feels like having an extra ops lead.&#34;
              </p>
              <footer className="flex items-center gap-3 pt-4 border-t border-outline-subtle">
                <div role="img" aria-label="Marcus Vance" className="w-12 h-12 rounded-full overflow-hidden border border-outline-subtle bg-teal-tint shrink-0">
                  <img src="https://lh3.googleusercontent.com/aida/ALJJyrBs0JFmyETYxnoKa17frPMXR5mrvGT8ritCQ0iPo0GyVAxHJCR-0YRhDVUgUe-_A4IPzuHuXR4dZHuqda_dVnVb0b30WSatYIvg55yaQjSpa8E1z2yq3wNXJfD42LFTZh7Jl605gJUGGlyp7YN03NJZbHIQYM9DbtEdHIN92u5ka_gn3r18PEvJ11aY9fDZgGJE_wUd-nLZYaBVBkerAH16VPDJT0OIKUVqTh30yrBenOgYSHgcHzzdx-O-t30" alt="Marcus Vance headshot" className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-body text-title-md text-deep-teal">Marcus Vance</p>
                  <p className="font-body text-body-sm text-text-muted">Engineering Lead, Kinetix</p>
                </div>
              </footer>
            </article>

            {/* Testimonial 3 */}
            <article className="h-full bg-light-surface-card text-light-on-surface-card rounded-xl border border-outline-subtle p-6 shadow-sm flex flex-col justify-between gap-6">
              <p className="font-body text-body-md text-light-on-surface text-pretty">
                &#34;Onboarding our 40-person operations team took one afternoon. The interface is clean, fast, and genuinely pleasant to open.&#34;
              </p>
              <footer className="flex items-center gap-3 pt-4 border-t border-outline-subtle">
                <div role="img" aria-label="Elena Morales" className="w-12 h-12 rounded-full overflow-hidden border border-outline-subtle bg-teal-tint shrink-0">
                  <img src="https://lh3.googleusercontent.com/aida/ALJJyrAQ84YInYo4_FZxnqBZXKYZHa-_0wQzq0kP2kYqEiacqdRDDwZuJV_KQdIgZrZaEcgpqy-tX5-SNsvy7nBfnRiShset1fbqNQ3aRRUso5g15FRaOoqrwWu9DKnIhSSMjUSYpWyBKbyy2JbcHVepWha4vcJt0lfIC8IPopV5kj1sirlKEEH_68dbAwaKYO_lYZjIsKseXwxBZLXgcjWfij0B_qWDn_VWkKBheSoi-FkOvr1NbxHxe0kDCUjp2g" alt="Elena Morales headshot" className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="font-body text-title-md text-deep-teal">Elena Morales</p>
                  <p className="font-body text-body-sm text-text-muted">Head of Operations, Brightpath</p>
                </div>
              </footer>
            </article>
          </div>
        </div>
      </section>

      {/* 7. Call-to-Action Banner */}
      <section className="pb-16 lg:pb-24">
        <div className="max-w-7xl mx-auto px-page-margin">
          <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-deep-teal via-deep-teal to-light-primary text-on-deep-teal px-6 py-12 sm:px-12 sm:py-16 shadow-lg">
            {/* Subtle abstract mint accent */}
            <div className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-bright-teal/20 blur-2xl" aria-hidden="true"></div>
            <div className="relative max-w-3xl mx-auto text-center flex flex-col items-center gap-gutter-lg">
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-deep-teal text-balance">
                Ready to keep every project on track?
              </h2>
              <p className="font-body text-body-lg text-teal-tint text-pretty max-w-xl">
                Start organizing tasks with AI in under two minutes. Free for teams up to 10 members.
              </p>
              <button type="button" className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-md bg-mint text-on-mint font-label text-label-lg shadow-sm hover:bg-mint-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint transition-colors duration-150 ease-out" onClick={() => go("register")}>
                <span>Create your free account</span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      </section>

    </main>

    {/* 8. Footer */}
    <footer id="contact" className="bg-deep-teal text-on-deep-teal border-t border-dark-surface-subtle">
      <div className="max-w-7xl mx-auto px-page-margin py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10">
        {/* Brand Column */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <a href="#" className="inline-flex items-center gap-2.5 w-fit" onClick={(e) => { e.preventDefault(); go("landing"); }}>
            <span className="relative flex items-center justify-center w-8 h-8 rounded-md bg-light-primary text-mint">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12h4l2.5-6 4 12 2.5-6H21"></path>
              </svg>
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-mint"></span>
            </span>
            <span className="font-headline text-title-lg text-on-deep-teal">PulseWork AI</span>
          </a>
          <p className="font-body text-body-sm text-teal-tint max-w-xs text-pretty">
            AI-powered task and team management built for calm, predictable execution.
          </p>
          {/* Social Icons */}
          <div className="flex items-center gap-3 pt-2">
            <a href="#" aria-label="PulseWork AI on X" className="w-9 h-9 rounded-md bg-dark-surface-subtle text-teal-tint hover:text-mint flex items-center justify-center transition-colors duration-150">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg>
            </a>
            <a href="#" aria-label="PulseWork AI on LinkedIn" className="w-9 h-9 rounded-md bg-dark-surface-subtle text-teal-tint hover:text-mint flex items-center justify-center transition-colors duration-150">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"></path></svg>
            </a>
            <a href="#" aria-label="PulseWork AI on GitHub" className="w-9 h-9 rounded-md bg-dark-surface-subtle text-teal-tint hover:text-mint flex items-center justify-center transition-colors duration-150">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z"></path></svg>
            </a>
          </div>
        </div>

        {/* Column 1: Product */}
        <div className="flex flex-col gap-3">
          <h3 className="font-label text-label-md text-on-deep-teal">Product</h3>
          <ul className="flex flex-col gap-2.5 text-teal-tint">
            <li><a href="#features" className="font-body text-body-sm hover:text-mint transition-colors">Features</a></li>
            <li><a href="#how-it-works" className="font-body text-body-sm hover:text-mint transition-colors">How it works</a></li>
            <li><a href="#pricing" className="font-body text-body-sm hover:text-mint transition-colors">Pricing</a></li>
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">Integrations</a></li>
          </ul>
        </div>

        {/* Column 2: Company */}
        <div className="flex flex-col gap-3">
          <h3 className="font-label text-label-md text-on-deep-teal">Company</h3>
          <ul className="flex flex-col gap-2.5 text-teal-tint">
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">About</a></li>
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">Careers</a></li>
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">Customers</a></li>
            <li><a href="#contact" className="font-body text-body-sm hover:text-mint transition-colors">Contact</a></li>
          </ul>
        </div>

        {/* Column 3: Resources */}
        <div className="flex flex-col gap-3">
          <h3 className="font-label text-label-md text-on-deep-teal">Resources</h3>
          <ul className="flex flex-col gap-2.5 text-teal-tint">
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">Help Center</a></li>
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">Templates</a></li>
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">API Docs</a></li>
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">System Status</a></li>
          </ul>
        </div>

        {/* Column 4: Legal */}
        <div className="flex flex-col gap-3">
          <h3 className="font-label text-label-md text-on-deep-teal">Legal</h3>
          <ul className="flex flex-col gap-2.5 text-teal-tint">
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">Terms of Service</a></li>
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">Security</a></li>
            <li><a href="#" className="font-body text-body-sm hover:text-mint transition-colors">Cookie Settings</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-dark-surface-subtle">
        <div className="max-w-7xl mx-auto px-page-margin py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-teal-tint">
          <p className="font-body text-body-sm">© 2026 PulseWork AI Inc. All rights reserved.</p>
          <p className="font-body text-body-sm">SOC 2 Type II Certified</p>
        </div>
      </div>
    </footer>

  </div>

  



    </>
  );
}
