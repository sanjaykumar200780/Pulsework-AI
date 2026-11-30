import { useState } from "react";

export default function Dashboard({ go }) {
  const [open, setOpen] = useState(false); // mobile sidebar

  return (
    <>

  <div className="min-h-screen flex bg-light-surface">

    {/* Left Sidebar (240px on desktop, collapses to icons on tablet, drawer on mobile) */}
    <aside id="dash-sidebar" className={(open ? "flex" : "hidden md:flex") + " md:w-20 lg:w-60 shrink-0 min-h-screen bg-deep-teal text-on-deep-teal flex-col justify-between p-4 lg:p-5 border-r border-dark-surface-subtle"}>
      <div className="flex flex-col gap-8">
        {/* Brand Logo */}
        <a href="#" className="inline-flex items-center justify-center lg:justify-start gap-2.5 lg:px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint rounded-sm" onClick={(e) => { e.preventDefault(); go("dashboard"); }}>
          <span className="relative flex items-center justify-center w-9 h-9 rounded-md bg-light-primary text-mint shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12h4l2.5-6 4 12 2.5-6H21"></path>
            </svg>
            <span role="status" aria-label="Live pulse" className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-mint ring-2 ring-deep-teal"></span>
          </span>
          <span className="hidden lg:inline font-headline text-title-lg text-on-deep-teal tracking-tight">PulseWork AI</span>
        </a>

        {/* Navigation Menu */}
        <nav className="flex flex-col gap-1.5" aria-label="Dashboard navigation">
          <a href="#" aria-current="page" className="flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-md bg-mint text-on-mint font-label text-label-lg shadow-sm" title="Dashboard" onClick={(e) => { e.preventDefault(); go("dashboard"); }}>
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">dashboard</span>
            <span className="hidden lg:inline">Dashboard</span>
          </a>
          <a href="#" className="flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-lg transition-colors duration-150" title="My Tasks" onClick={(e) => { e.preventDefault(); go("task"); }}>
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">check_box</span>
            <span className="hidden lg:inline">My Tasks</span>
          </a>
          <a href="#" className="flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-lg transition-colors duration-150" title="New Task" onClick={(e) => { e.preventDefault(); go("task"); }}>
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">add_circle</span>
            <span className="hidden lg:inline">New Task</span>
          </a>
          <a href="#" className="flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-lg transition-colors duration-150" title="Team">
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">group</span>
            <span className="hidden lg:inline">Team</span>
          </a>
          <a href="#" className="flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-lg transition-colors duration-150" title="Calendar">
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">calendar_month</span>
            <span className="hidden lg:inline">Calendar</span>
          </a>
          <a href="#" className="flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-lg transition-colors duration-150" title="Reports">
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">bar_chart</span>
            <span className="hidden lg:inline">Reports</span>
          </a>
          <a href="#" className="flex items-center justify-center lg:justify-start gap-3 px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-lg transition-colors duration-150" title="Settings">
            <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">settings</span>
            <span className="hidden lg:inline">Settings</span>
          </a>
        </nav>
      </div>

      {/* Bottom User Profile + Log out */}
      <div className="pt-4 border-t border-dark-surface-subtle flex flex-col gap-3">
        <div className="flex items-center justify-center lg:justify-start gap-3 px-1">
          <div role="img" aria-label="Sanjay Patel" className="w-10 h-10 rounded-full overflow-hidden border border-mint/40 shrink-0">
            <img src="https://lh3.googleusercontent.com/aida/ALJJyrCNdhUIdYomVSVI2QgfMCfNkTG0SSawcbxaPIJDaN4BwqnsY9lGRpWKKw_zd59O9-6-2ZIV1dByFzoPVpyf1jnvhgV0Hg2vgbVGUHaj8-1TaPJS22y0_lD5Z-yjGRTCfQmNWWssqB37wiqstDI49mrb4wNztgXM6JMFxtKfWwUAneKDUXpCJmyE63zKe1TehBN-Ye4LBBaLU_q3poBlt8UroQ7rgeYYM4yV1vN1uj95S_e-tVkRlVUo" alt="Sanjay Patel" className="w-full h-full object-cover" />
          </div>
          <div className="hidden lg:block min-w-0">
            <p className="font-label text-label-md text-on-deep-teal truncate">Sanjay Patel</p>
            <p className="font-body text-body-sm text-teal-tint truncate">Product Director</p>
          </div>
        </div>
        <button type="button" className="flex items-center justify-center lg:justify-start gap-2.5 px-3 py-2 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-md transition-colors duration-150" title="Log out" onClick={() => go("landing")}>
          <span className="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">logout</span>
          <span className="hidden lg:inline">Log out</span>
        </button>
      </div>
    </aside>

    {/* Main Column */}
    <div className="flex-1 min-w-0 flex flex-col">

      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-light-surface-card border-b border-outline-subtle px-page-margin py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={() => setOpen(!open)} id="dash-sidebar-toggle" type="button" aria-label="Toggle sidebar" className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-outline-subtle text-deep-teal hover:bg-teal-tint">
            <span className="material-symbols-outlined text-title-lg">menu</span>
          </button>
          <div>
            <h1 className="font-headline text-headline-md text-deep-teal">
              Good morning, Sanjay
            </h1>
            <p className="font-body text-body-sm text-text-muted tabular-nums">
              Sunday, November 29, 2026
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-1 sm:flex-initial justify-end">
          <div className="relative hidden sm:flex items-center w-64">
            <span className="material-symbols-outlined text-title-md text-text-muted absolute left-3.5 pointer-events-none" aria-hidden="true">search</span>
            <input type="search" placeholder="Search tasks..." aria-label="Search tasks" className="w-full pl-10 pr-4 py-2 rounded-md border border-outline-subtle bg-light-surface text-light-on-surface font-body text-body-sm placeholder:text-text-muted focus:border-light-primary focus:ring-2 focus:ring-bright-teal/25 focus:outline-none" />
          </div>

          <button type="button" aria-label="Notifications" className="relative inline-flex items-center justify-center w-10 h-10 rounded-md border border-outline-subtle bg-light-surface-card text-deep-teal hover:bg-teal-tint transition-colors duration-150 shrink-0">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">notifications</span>
            <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-light-error"></span>
          </button>

          {/* COMPONENT: button-primary */}
          <a href="#" className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-md shadow-sm hover:bg-deep-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bright-teal transition-colors duration-150 shrink-0" onClick={(e) => { e.preventDefault(); go("task"); }}>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
            <span>New Task</span>
          </a>
        </div>
      </header>

      {/* Main Dashboard Content */}
      <main className="flex-1 p-page-margin lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-6">

        {/* 1. Four Summary Cards in a Row */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch" aria-label="Task summary metrics">
          {/* Card 1: Total Tasks */}
          <article className="h-full bg-light-surface-card rounded-lg border border-outline-subtle p-5 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-text-muted">Total Tasks</span>
              <span className="w-9 h-9 rounded-md bg-teal-tint text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">assignment</span>
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-headline-lg text-deep-teal tabular-nums">48</span>
              <span className="font-label text-label-sm tabular-nums" style={{ color: "#166534" }}>+8% this week</span>
            </div>
          </article>

          {/* Card 2: In Progress */}
          <article className="h-full bg-light-surface-card rounded-lg border border-outline-subtle p-5 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-text-muted">In Progress</span>
              <span className="w-9 h-9 rounded-md bg-teal-tint text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">pending_actions</span>
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-headline-lg text-deep-teal tabular-nums">12</span>
              <span className="font-label text-label-sm tabular-nums" style={{ color: "#166534" }}>+4% this week</span>
            </div>
          </article>

          {/* Card 3: Completed */}
          <article className="h-full bg-light-surface-card rounded-lg border border-outline-subtle p-5 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-text-muted">Completed</span>
              <span className="w-9 h-9 rounded-md bg-mint-tint text-on-mint-tint flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">task_alt</span>
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-headline-lg text-deep-teal tabular-nums">30</span>
              <span className="font-label text-label-sm tabular-nums" style={{ color: "#166534" }}>+12% this week</span>
            </div>
          </article>

          {/* Card 4: Overdue */}
          <article className="h-full bg-light-surface-card rounded-lg border border-outline-subtle p-5 shadow-sm flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-md text-text-muted">Overdue</span>
              <span className="w-9 h-9 rounded-md bg-light-surface-subtle text-light-error flex items-center justify-center">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">warning</span>
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-headline text-headline-lg text-deep-teal tabular-nums">6</span>
              <span className="font-label text-label-sm text-light-error tabular-nums">+2% this week</span>
            </div>
          </article>
        </section>

        {/* Main Grid: Charts + Table (8 cols) & Right Column (4 cols) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

          {/* Left/Center 8 Columns */}
          <div className="xl:col-span-8 flex flex-col gap-6">

            {/* 2. Two Large Chart Cards Side by Side */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* Task Progress Bar Chart */}
              <section className="h-full bg-light-surface-card rounded-xl border border-outline-subtle p-6 shadow-sm flex flex-col justify-between gap-5" aria-labelledby="chart-progress-heading">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 id="chart-progress-heading" className="font-headline text-title-lg text-deep-teal">Task Progress</h2>
                    <p className="font-body text-body-sm text-text-muted">Completed per day (last 7 days)</p>
                  </div>
                  <span className="font-label text-label-sm px-2.5 py-1 rounded-full bg-teal-tint text-on-teal-tint tabular-nums">30 total</span>
                </div>

                {/* 7-day Bar Chart in Teal Shades */}
                <div className="grid grid-cols-7 gap-2.5 items-end h-44 pt-4">
                  <div className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-label text-label-sm text-text-muted tabular-nums">3</span>
                    <div className="w-full bg-teal-tint rounded-sm h-14"></div>
                    <span className="font-label text-label-sm text-text-muted">Mon</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-label text-label-sm text-text-muted tabular-nums">5</span>
                    <div className="w-full bg-mint rounded-sm h-24"></div>
                    <span className="font-label text-label-sm text-text-muted">Tue</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-label text-label-sm text-text-muted tabular-nums">4</span>
                    <div className="w-full bg-teal-tint rounded-sm h-20"></div>
                    <span className="font-label text-label-sm text-text-muted">Wed</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-label text-label-sm text-text-muted tabular-nums">6</span>
                    <div className="w-full bg-bright-teal rounded-sm h-28"></div>
                    <span className="font-label text-label-sm text-text-muted">Thu</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-label text-label-sm text-text-muted tabular-nums">7</span>
                    <div className="w-full bg-light-primary rounded-sm h-32"></div>
                    <span className="font-label text-label-sm text-text-muted">Fri</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-label text-label-sm text-text-muted tabular-nums">2</span>
                    <div className="w-full bg-teal-tint rounded-sm h-10"></div>
                    <span className="font-label text-label-sm text-text-muted">Sat</span>
                  </div>
                  <div className="flex flex-col items-center gap-2 h-full justify-end">
                    <span className="font-label text-label-sm text-deep-teal tabular-nums">3</span>
                    <div className="w-full bg-deep-teal rounded-sm h-16"></div>
                    <span className="font-label text-label-sm text-deep-teal">Sun</span>
                  </div>
                </div>
              </section>

              {/* Tasks by Priority Donut Chart */}
              <section className="h-full bg-light-surface-card rounded-xl border border-outline-subtle p-6 shadow-sm flex flex-col justify-between gap-5" aria-labelledby="chart-priority-heading">
                <div>
                  <h2 id="chart-priority-heading" className="font-headline text-title-lg text-deep-teal">Tasks by Priority</h2>
                  <p className="font-body text-body-sm text-text-muted">Active workload distribution</p>
                </div>

                <div className="flex items-center justify-between gap-6">
                  {/* SVG Donut Chart (48 tasks: Low 18 [37.5%], Medium 20 [41.7%], High 10 [20.8%]) */}
                  <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
                    <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120" aria-label="Tasks by priority donut chart">
                      {/* Background ring */}
                      <circle cx="60" cy="60" r="44" fill="none" stroke="#EFF1F3" strokeWidth="16"></circle>
                      {/* Low (green): 37.5% of 276.46 = 103.67 */}
                      <circle cx="60" cy="60" r="44" fill="none" stroke="#16A34A" strokeWidth="16" strokeDasharray="103.67 276.46" strokeDashoffset="0"></circle>
                      {/* Medium (amber): 41.7% of 276.46 = 115.28 */}
                      <circle cx="60" cy="60" r="44" fill="none" stroke="#D97706" strokeWidth="16" strokeDasharray="115.28 276.46" strokeDashoffset="-103.67"></circle>
                      {/* High (red): 20.8% of 276.46 = 57.51 */}
                      <circle cx="60" cy="60" r="44" fill="none" stroke="#DC2626" strokeWidth="16" strokeDasharray="57.51 276.46" strokeDashoffset="-218.95"></circle>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-headline text-headline-md text-deep-teal tabular-nums">48</span>
                      <span className="font-label text-label-sm text-text-muted">Tasks</span>
                    </div>
                  </div>

                  {/* Legend */}
                  <ul className="flex flex-col gap-3 flex-1">
                    <li className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: "#16A34A" }}></span>
                        <span className="font-body text-body-sm text-deep-teal">Low</span>
                      </span>
                      <span className="font-label text-label-md text-deep-teal tabular-nums">18</span>
                    </li>
                    <li className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: "#D97706" }}></span>
                        <span className="font-body text-body-sm text-deep-teal">Medium</span>
                      </span>
                      <span className="font-label text-label-md text-deep-teal tabular-nums">20</span>
                    </li>
                    <li className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full shrink-0 bg-light-error"></span>
                        <span className="font-body text-body-sm text-deep-teal">High</span>
                      </span>
                      <span className="font-label text-label-md text-deep-teal tabular-nums">10</span>
                    </li>
                  </ul>
                </div>
              </section>
            </div>

            {/* 3. Recent Tasks Table Card */}
            <section className="bg-light-surface-card rounded-xl border border-outline-subtle shadow-sm overflow-hidden" aria-labelledby="recent-tasks-heading">
              <div className="px-6 py-5 border-b border-outline-subtle flex items-center justify-between gap-4">
                <h2 id="recent-tasks-heading" className="font-headline text-title-lg text-deep-teal">Recent Tasks</h2>
                <a href="#" className="font-label text-label-md text-light-primary hover:text-deep-teal transition-colors">View all</a>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline-subtle bg-light-surface">
                      <th scope="col" className="px-6 py-3 font-label text-label-sm text-text-muted uppercase">Task title</th>
                      <th scope="col" className="px-6 py-3 font-label text-label-sm text-text-muted uppercase">Assigned to</th>
                      <th scope="col" className="px-6 py-3 font-label text-label-sm text-text-muted uppercase">Priority</th>
                      <th scope="col" className="px-6 py-3 font-label text-label-sm text-text-muted uppercase">Due date</th>
                      <th scope="col" className="px-6 py-3 font-label text-label-sm text-text-muted uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-subtle">
                    {/* Row 1 */}
                    <tr className="hover:bg-light-surface transition-colors">
                      <td className="px-6 py-4 font-body text-title-md text-deep-teal">Finalize Q4 onboarding flow</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <img src="https://lh3.googleusercontent.com/aida/ALJJyrCtIZ14baJSEZEPyk97Va83I-Yxzi42IT41QZdjMPA7zvoEeG7sAZjFkcfssfdt5xP_wJV3bZhS6K7zEHn1hGTAWhGYu5SVM56U2Mtn6WKfkPLvQJ0ZgssEJRoKOPXcwOVfTrcfJJB_zhEcG12nHb7cNusvHluek8YKJhpmuT7nHmCEFSQQXplSuqp2UZiml_0SKrISpfUji5J_tmkYfkFgqs_gxo7LYhAJLyjV0BLpyyuqrDx0lF9SqwCr" alt="Maya Lin" className="w-7 h-7 rounded-full object-cover shrink-0" />
                          <span className="font-body text-body-sm text-light-on-surface">Maya Lin</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm bg-light-error text-light-on-error">High</span>
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm text-text-muted tabular-nums">Nov 30</td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm bg-teal-tint text-on-teal-tint">In Progress</span>
                      </td>
                    </tr>

                    {/* Row 2 */}
                    <tr className="hover:bg-light-surface transition-colors">
                      <td className="px-6 py-4 font-body text-title-md text-deep-teal">Design home page</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <img src="https://lh3.googleusercontent.com/aida/ALJJyrBqBLGFeBZeuhxaEeOR6wIkxHYf-8RCDABeJrLJJOAjT7W0NDMxjMVaIzoE_3cndyyeyI4S_vBB1uV5k-hGu1LJAEetDv298wqNNmNAWu-PNIgQVeV92zi2slpG2x8JW__-9DOkR1GdJWAHhxTrucgvBr37Cg06kWp6wO5OU1zNYZC8QsbBBV2r64Mc4XBTiTfwC8dqNMsk6mwc60q4Pvulq7XvF5we5b9agCodRW7ZKmXhon5A" alt="Priya Nair" className="w-7 h-7 rounded-full object-cover shrink-0" />
                          <span className="font-body text-body-sm text-light-on-surface">Priya Nair</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm" style={{ backgroundColor: "#FEF3C7", color: "#92400E" }}>Medium</span>
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm text-text-muted tabular-nums">Nov 29</td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm bg-mint-tint text-on-mint-tint">Done</span>
                      </td>
                    </tr>

                    {/* Row 3 */}
                    <tr className="hover:bg-light-surface transition-colors">
                      <td className="px-6 py-4 font-body text-title-md text-deep-teal">API rate-limit audit</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <img src="https://lh3.googleusercontent.com/aida/ALJJyrBs0JFmyETYxnoKa17frPMXR5mrvGT8ritCQ0iPo0GyVAxHJCR-0YRhDVUgUe-_A4IPzuHuXR4dZHuqda_dVnVb0b30WSatYIvg55yaQjSpa8E1z2yq3wNXJfD42LFTZh7Jl605gJUGGlyp7YN03NJZbHIQYM9DbtEdHIN92u5ka_gn3r18PEvJ11aY9fDZgGJE_wUd-nLZYaBVBkerAH16VPDJT0OIKUVqTh30yrBenOgYSHgcHzzdx-O-t30" alt="Marcus Vance" className="w-7 h-7 rounded-full object-cover shrink-0" />
                          <span className="font-body text-body-sm text-light-on-surface">Marcus Vance</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm bg-light-error text-light-on-error">High</span>
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm text-text-muted tabular-nums">Dec 2</td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm bg-light-surface-subtle text-light-on-surface-subtle">To Do</span>
                      </td>
                    </tr>

                    {/* Row 4 */}
                    <tr className="hover:bg-light-surface transition-colors">
                      <td className="px-6 py-4 font-body text-title-md text-deep-teal">Update customer digest copy</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <img src="https://lh3.googleusercontent.com/aida/ALJJyrAQ84YInYo4_FZxnqBZXKYZHa-_0wQzq0kP2kYqEiacqdRDDwZuJV_KQdIgZrZaEcgpqy-tX5-SNsvy7nBfnRiShset1fbqNQ3aRRUso5g15FRaOoqrwWu9DKnIhSSMjUSYpWyBKbyy2JbcHVepWha4vcJt0lfIC8IPopV5kj1sirlKEEH_68dbAwaKYO_lYZjIsKseXwxBZLXgcjWfij0B_qWDn_VWkKBheSoi-FkOvr1NbxHxe0kDCUjp2g" alt="Elena Morales" className="w-7 h-7 rounded-full object-cover shrink-0" />
                          <span className="font-body text-body-sm text-light-on-surface">Elena Morales</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm" style={{ backgroundColor: "#DCFCE7", color: "#166534" }}>Low</span>
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm text-text-muted tabular-nums">Dec 4</td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm bg-teal-tint text-on-teal-tint">In Progress</span>
                      </td>
                    </tr>

                    {/* Row 5 */}
                    <tr className="hover:bg-light-surface transition-colors">
                      <td className="px-6 py-4 font-body text-title-md text-deep-teal">Prepare sprint retro deck</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2.5">
                          <img src="https://lh3.googleusercontent.com/aida/ALJJyrCNdhUIdYomVSVI2QgfMCfNkTG0SSawcbxaPIJDaN4BwqnsY9lGRpWKKw_zd59O9-6-2ZIV1dByFzoPVpyf1jnvhgV0Hg2vgbVGUHaj8-1TaPJS22y0_lD5Z-yjGRTCfQmNWWssqB37wiqstDI49mrb4wNztgXM6JMFxtKfWwUAneKDUXpCJmyE63zKe1TehBN-Ye4LBBaLU_q3poBlt8UroQ7rgeYYM4yV1vN1uj95S_e-tVkRlVUo" alt="Sanjay Patel" className="w-7 h-7 rounded-full object-cover shrink-0" />
                          <span className="font-body text-body-sm text-light-on-surface">Sanjay Patel</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm" style={{ backgroundColor: "#FEF3C7", color: "#92400E" }}>Medium</span>
                      </td>
                      <td className="px-6 py-4 font-body text-body-sm text-text-muted tabular-nums">Dec 5</td>
                      <td className="px-6 py-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full font-label text-label-sm bg-mint-tint text-on-mint-tint">Done</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* 4. Right-Side Column (4 Columns) */}
          <aside className="xl:col-span-4 flex flex-col gap-6">

            {/* AI Tip Card */}
            <section className="rounded-xl bg-gradient-to-br from-deep-teal to-light-primary text-on-deep-teal p-6 shadow-md flex flex-col gap-4" aria-label="AI suggestion">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-md bg-light-surface-card/15 text-mint flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">auto_awesome</span>
                </span>
                <span className="font-label text-label-md text-mint">PulseWork AI</span>
              </div>
              <p className="font-body text-body-md text-on-deep-teal text-pretty">
                AI suggests: 3 tasks are due tomorrow. Reprioritize now?
              </p>
              <button type="button" className="self-start inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-mint text-on-mint font-label text-label-md hover:bg-mint-tint transition-colors duration-150" onClick={() => go("task")}>
                <span>Review tasks</span>
              </button>
            </section>

            {/* Team Activity Card */}
            <section className="bg-light-surface-card rounded-xl border border-outline-subtle p-6 shadow-sm flex flex-col gap-4" aria-labelledby="activity-heading">
              <h2 id="activity-heading" className="font-headline text-title-lg text-deep-teal">Team Activity</h2>
              <ul className="flex flex-col gap-4">
                <li className="flex items-start gap-3">
                  <img src="https://lh3.googleusercontent.com/aida/ALJJyrBqBLGFeBZeuhxaEeOR6wIkxHYf-8RCDABeJrLJJOAjT7W0NDMxjMVaIzoE_3cndyyeyI4S_vBB1uV5k-hGu1LJAEetDv298wqNNmNAWu-PNIgQVeV92zi2slpG2x8JW__-9DOkR1GdJWAHhxTrucgvBr37Cg06kWp6wO5OU1zNYZC8QsbBBV2r64Mc4XBTiTfwC8dqNMsk6mwc60q4Pvulq7XvF5we5b9agCodRW7ZKmXhon5A" alt="Priya Nair" className="w-9 h-9 rounded-full object-cover shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-body-sm text-light-on-surface">
                      <span className="font-label text-deep-teal">Priya</span> completed Design home page
                    </p>
                    <span className="font-label text-label-sm text-text-muted tabular-nums">2h ago</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <img src="https://lh3.googleusercontent.com/aida/ALJJyrBs0JFmyETYxnoKa17frPMXR5mrvGT8ritCQ0iPo0GyVAxHJCR-0YRhDVUgUe-_A4IPzuHuXR4dZHuqda_dVnVb0b30WSatYIvg55yaQjSpa8E1z2yq3wNXJfD42LFTZh7Jl605gJUGGlyp7YN03NJZbHIQYM9DbtEdHIN92u5ka_gn3r18PEvJ11aY9fDZgGJE_wUd-nLZYaBVBkerAH16VPDJT0OIKUVqTh30yrBenOgYSHgcHzzdx-O-t30" alt="Marcus Vance" className="w-9 h-9 rounded-full object-cover shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-body-sm text-light-on-surface">
                      <span className="font-label text-deep-teal">Marcus</span> updated API rate-limit audit
                    </p>
                    <span className="font-label text-label-sm text-text-muted tabular-nums">4h ago</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <img src="https://lh3.googleusercontent.com/aida/ALJJyrCtIZ14baJSEZEPyk97Va83I-Yxzi42IT41QZdjMPA7zvoEeG7sAZjFkcfssfdt5xP_wJV3bZhS6K7zEHn1hGTAWhGYu5SVM56U2Mtn6WKfkPLvQJ0ZgssEJRoKOPXcwOVfTrcfJJB_zhEcG12nHb7cNusvHluek8YKJhpmuT7nHmCEFSQQXplSuqp2UZiml_0SKrISpfUji5J_tmkYfkFgqs_gxo7LYhAJLyjV0BLpyyuqrDx0lF9SqwCr" alt="Maya Lin" className="w-9 h-9 rounded-full object-cover shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-body-sm text-light-on-surface">
                      <span className="font-label text-deep-teal">Maya</span> assigned Finalize Q4 onboarding flow
                    </p>
                    <span className="font-label text-label-sm text-text-muted tabular-nums">5h ago</span>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <img src="https://lh3.googleusercontent.com/aida/ALJJyrAQ84YInYo4_FZxnqBZXKYZHa-_0wQzq0kP2kYqEiacqdRDDwZuJV_KQdIgZrZaEcgpqy-tX5-SNsvy7nBfnRiShset1fbqNQ3aRRUso5g15FRaOoqrwWu9DKnIhSSMjUSYpWyBKbyy2JbcHVepWha4vcJt0lfIC8IPopV5kj1sirlKEEH_68dbAwaKYO_lYZjIsKseXwxBZLXgcjWfij0B_qWDn_VWkKBheSoi-FkOvr1NbxHxe0kDCUjp2g" alt="Elena Morales" className="w-9 h-9 rounded-full object-cover shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-body-sm text-light-on-surface">
                      <span className="font-label text-deep-teal">Elena</span> commented on Customer digest copy
                    </p>
                    <span className="font-label text-label-sm text-text-muted tabular-nums">Yesterday</span>
                  </div>
                </li>
              </ul>
            </section>

            {/* Upcoming Deadlines Card */}
            <section className="bg-light-surface-card rounded-xl border border-outline-subtle p-6 shadow-sm flex flex-col gap-4" aria-labelledby="deadlines-heading">
              <h2 id="deadlines-heading" className="font-headline text-title-lg text-deep-teal">Upcoming Deadlines</h2>
              <ul className="flex flex-col gap-3">
                <li className="flex items-center gap-3 p-3 rounded-lg bg-light-surface border border-outline-subtle">
                  <span className="px-2.5 py-1.5 rounded-md bg-teal-tint text-on-teal-tint font-label text-label-sm tabular-nums shrink-0">Nov 30</span>
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-deep-teal truncate">Finalize Q4 onboarding flow</p>
                    <p className="font-body text-body-sm text-text-muted">Maya Lin</p>
                  </div>
                </li>
                <li className="flex items-center gap-3 p-3 rounded-lg bg-light-surface border border-outline-subtle">
                  <span className="px-2.5 py-1.5 rounded-md bg-teal-tint text-on-teal-tint font-label text-label-sm tabular-nums shrink-0">Dec 02</span>
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-deep-teal truncate">API rate-limit audit</p>
                    <p className="font-body text-body-sm text-text-muted">Marcus Vance</p>
                  </div>
                </li>
                <li className="flex items-center gap-3 p-3 rounded-lg bg-light-surface border border-outline-subtle">
                  <span className="px-2.5 py-1.5 rounded-md bg-teal-tint text-on-teal-tint font-label text-label-sm tabular-nums shrink-0">Dec 04</span>
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-deep-teal truncate">Update customer digest copy</p>
                    <p className="font-body text-body-sm text-text-muted">Elena Morales</p>
                  </div>
                </li>
              </ul>
            </section>

          </aside>

        </div>
      </main>
    </div>
  </div>

  



    </>
  );
}
