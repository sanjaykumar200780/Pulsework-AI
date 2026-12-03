import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import BrandMark from "../components/BrandMark";
import Field from "../components/Field";
import { createTask, getEmployees } from "../lib/api";

// Today's date as YYYY-MM-DD (used to block past dates)
const today = new Date().toLocaleDateString("en-CA");

// Zod schema: the rules for the task form
const schema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().min(10, "Description must be at least 10 characters").max(500),
  assignedTo: z.string().min(1, "Please select an employee"),
  priority: z.string().min(1, "Please select a priority"),
  dueDate: z
    .string()
    .min(1, "Please select a due date")
    .refine((date) => date >= today, "Due date cannot be in the past"),
});

// The three priority buttons (colors for the selected state and the preview badge)
const priorities = [
  { value: "Low", dot: "#16A34A", checked: "peer-checked:border-[#16A34A] peer-checked:bg-[#DCFCE7] peer-checked:text-[#166534]", badge: "bg-[#DCFCE7] text-[#166534]" },
  { value: "Medium", dot: "#D97706", checked: "peer-checked:border-[#D97706] peer-checked:bg-[#FEF3C7] peer-checked:text-[#92400E]", badge: "bg-[#FEF3C7] text-[#92400E]" },
  { value: "High", dot: "#DC2626", checked: "peer-checked:border-light-error peer-checked:bg-[#FEE2E2] peer-checked:text-[#991B1B]", badge: "bg-[#FEE2E2] text-[#991B1B]" },
];

export default function TaskForm({ go }) {
  const [open, setOpen] = useState(false); // mobile sidebar
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [employeeError, setEmployeeError] = useState("");

  useEffect(() => {
    let cancelled = false;
    getEmployees()
      .then((items) => {
        if (!cancelled) setEmployees(items);
      })
      .catch((error) => {
        if (!cancelled) setEmployeeError(error.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { priority: "Medium" },
  });

  // useWatch gives us the live values for the preview card
  const description = useWatch({ control, name: "description" }) || "";
  const assignedTo = useWatch({ control, name: "assignedTo" }) || "";
  const priority = useWatch({ control, name: "priority" }) || "Medium";
  const title = useWatch({ control, name: "title" }) || "";
  const dueDate = useWatch({ control, name: "dueDate" }) || "";
  const assignee = employees.find((employee) => employee.name === assignedTo);
  const currentPriority = priorities.find((p) => p.value === priority) || priorities[1];

  const onSubmit = async (data) => {
    setSubmitError("");
    setIsSubmitting(true);
    try {
      await createTask(data);
      reset({ priority: "Medium" });
      go("dashboard");
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>

  <div className="min-h-screen flex bg-light-surface">

    {/* Left Sidebar (240px, #0F3D3E) */}
    <aside id="app-sidebar" className={(open ? "flex" : "hidden lg:flex") + " w-60 shrink-0 min-h-screen bg-deep-teal text-on-deep-teal flex-col justify-between p-5 border-r border-dark-surface-subtle"}>
      <div className="flex flex-col gap-8">
        {/* Brand Logo */}
        <a href="#" className="inline-flex items-center gap-2.5 px-2 w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mint rounded-sm" onClick={(e) => { e.preventDefault(); go("dashboard"); }}>
          <BrandMark size="small" />
          <span className="font-headline text-title-lg text-on-deep-teal tracking-tight">PulseWork AI</span>
        </a>

        {/* Navigation Menu */}
        <nav className="flex flex-col gap-1.5" aria-label="Dashboard navigation">
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-lg transition-colors duration-150" onClick={(e) => { e.preventDefault(); go("dashboard"); }}>
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">dashboard</span>
            <span>Dashboard</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-lg transition-colors duration-150" onClick={(e) => { e.preventDefault(); go("task"); }}>
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">check_box</span>
            <span>My Tasks</span>
          </a>
          <a href="#" aria-current="page" className="flex items-center gap-3 px-3 py-2.5 rounded-md bg-mint text-on-mint font-label text-label-lg shadow-sm" onClick={(e) => { e.preventDefault(); go("task"); }}>
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">add_circle</span>
            <span>New Task</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-lg transition-colors duration-150" onClick={(event) => { event.preventDefault(); go("team"); }}>
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">group</span>
            <span>Team</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-lg transition-colors duration-150">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">calendar_month</span>
            <span>Calendar</span>
          </a>
          <a href="#" className="flex items-center gap-3 px-3 py-2.5 rounded-md text-teal-tint hover:bg-dark-surface-subtle hover:text-on-deep-teal font-label text-label-lg transition-colors duration-150">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">settings</span>
            <span>Settings</span>
          </a>
        </nav>
      </div>

      {/* Bottom User Profile */}
      <div className="pt-4 border-t border-dark-surface-subtle flex items-center gap-3 px-2">
        <div role="img" aria-label="Maya Lin" className="w-10 h-10 rounded-full overflow-hidden border border-mint/40 shrink-0">
          <span className="flex h-full w-full items-center justify-center bg-[#E4E0FF] font-label text-label-sm text-[#4B418E]">ML</span>
        </div>
        <div className="min-w-0">
          <p className="font-label text-label-md text-on-deep-teal truncate">Maya Lin</p>
          <p className="font-body text-body-sm text-teal-tint truncate">Product Lead</p>
        </div>
      </div>
    </aside>

    {/* Main Column */}
    <div className="flex-1 min-w-0 flex flex-col">

      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-16 bg-light-surface-card border-b border-outline-subtle px-page-margin flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <button onClick={() => setOpen(!open)} id="sidebar-toggle" type="button" aria-label="Toggle sidebar" className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-outline-subtle text-deep-teal hover:bg-teal-tint">
            <span className="material-symbols-outlined text-title-lg">menu</span>
          </button>

          <div className="relative flex items-center w-full">
            <span className="material-symbols-outlined text-title-md text-text-muted absolute left-3.5 pointer-events-none" aria-hidden="true">search</span>
            <input type="search" placeholder="Search tasks, projects, or teammates..." aria-label="Search workspace" className="w-full pl-10 pr-4 py-2 rounded-md border border-outline-subtle bg-light-surface text-light-on-surface font-body text-body-sm placeholder:text-text-muted focus:border-light-primary focus:ring-2 focus:ring-bright-teal/25 focus:outline-none" />
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button type="button" aria-label="Notifications" className="relative inline-flex items-center justify-center w-10 h-10 rounded-md border border-outline-subtle bg-light-surface-card text-deep-teal hover:bg-teal-tint transition-colors duration-150">
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">notifications</span>
            <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-bright-teal"></span>
          </button>

          <div role="img" aria-label="Maya Lin profile" className="w-10 h-10 rounded-full overflow-hidden border border-outline-subtle shrink-0">
            <span className="flex h-full w-full items-center justify-center bg-[#E4E0FF] font-label text-label-sm text-[#4B418E]">ML</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 p-page-margin lg:p-8 max-w-7xl w-full mx-auto flex flex-col gap-6">

        {/* Breadcrumb & Page Header */}
        <div className="flex flex-col gap-1.5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 font-label text-label-md text-text-muted">
            <a href="#" className="hover:text-deep-teal transition-colors" onClick={(e) => { e.preventDefault(); go("dashboard"); }}>Tasks</a>
            <span>/</span>
            <span className="text-light-primary">New Task</span>
          </nav>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-deep-teal">
            Create New Task
          </h1>
          <p className="font-body text-body-md text-text-muted">
            Fill in the details and assign it to your team.
          </p>
        </div>

        {/* Two-Pane Grid: Form Card + Right Side Panel */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">

          {/* Form Card */}
          <section className="xl:col-span-8 bg-light-surface-card rounded-xl border border-outline-subtle shadow-sm p-6 sm:p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-6" noValidate>
              {submitError && <p role="alert" className="md:col-span-2 font-body text-body-sm text-light-error">{submitError}</p>}
              <div className="md:col-span-2">
                <Field label="Task title" placeholder="e.g., Finalize Q3 onboarding checklist" error={errors.title?.message} {...register("title")} />
              </div>

              {/* Description with character counter */}
              <div className="md:col-span-2 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="font-label text-label-md text-deep-teal">Description</label>
                  <span className="font-label text-label-sm text-text-muted">{description.length} / 500</span>
                </div>
                <textarea
                  rows="4"
                  maxLength="500"
                  placeholder="Outline the goal, acceptance criteria, and any helpful links..."
                  {...register("description")}
                  className={`w-full px-4 py-2.5 rounded-md bg-light-surface-card text-light-on-surface font-body text-body-md placeholder:text-text-muted focus:outline-none transition-colors duration-150 resize-none ${
                    errors.description ? "border-2 border-light-error" : "border border-outline focus:border-light-primary focus:ring-2 focus:ring-bright-teal/25"
                  }`}
                />
                {errors.description && <p className="font-body text-body-sm text-light-error">{errors.description.message}</p>}
              </div>

              {/* Assigned employee */}
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-md text-deep-teal">Assigned employee</label>
                <div className="relative flex items-center">
                  <select
                    {...register("assignedTo")}
                    className={`w-full appearance-none px-4 py-2.5 rounded-md bg-light-surface-card text-light-on-surface font-body text-body-md focus:outline-none ${
                      errors.assignedTo ? "border-2 border-light-error" : "border border-outline focus:border-light-primary focus:ring-2 focus:ring-bright-teal/25"
                    }`}
                  >
                    <option value="">Select employee</option>
                    {employees.map((employee) => (
                      <option key={employee._id} value={employee.name}>{employee.name}</option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined text-title-md text-text-muted absolute right-3 pointer-events-none">expand_more</span>
                </div>
                {errors.assignedTo && <p className="font-body text-body-sm text-light-error">{errors.assignedTo.message}</p>}
                {employeeError && <p role="alert" className="font-body text-body-sm text-light-error">{employeeError}</p>}
                {!employeeError && employees.length === 0 && (
                  <p className="font-body text-body-sm text-text-muted">
                    No employees yet. <button type="button" className="underline" onClick={() => go("team")}>Add team members</button>
                  </p>
                )}
              </div>

              {/* Due date */}
              <Field label="Due date" icon="calendar_today" type="date" error={errors.dueDate?.message} {...register("dueDate")} />

              {/* Priority buttons */}
              <div className="md:col-span-2 flex flex-col gap-1.5">
                <span className="font-label text-label-md text-deep-teal">Priority</span>
                <div className="grid grid-cols-3 gap-3">
                  {priorities.map((p) => (
                    <label key={p.value} className="cursor-pointer">
                      <input type="radio" value={p.value} {...register("priority")} className="peer sr-only" />
                      <span className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-outline bg-light-surface-card font-label text-label-md text-text-muted transition-colors peer-checked:border-2 ${p.checked}`}>
                        <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: p.dot }}></span>
                        {p.value}
                      </span>
                    </label>
                  ))}
                </div>
                {errors.priority && <p className="font-body text-body-sm text-light-error">{errors.priority.message}</p>}
              </div>

              <div className="md:col-span-2 flex flex-wrap items-center justify-end gap-3">
                <button type="button" onClick={() => go("dashboard")} className="inline-flex items-center justify-center px-6 py-2.5 rounded-md border border-outline bg-light-surface-card text-deep-teal font-label text-label-lg hover:bg-teal-tint transition-colors duration-150">
                  <span>Cancel</span>
                </button>
                <button type="submit" disabled={isSubmitting} className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg shadow-sm hover:bg-deep-teal transition-colors duration-150 disabled:opacity-60">
                  <span>{isSubmitting ? "Creating..." : "Create Task"}</span>
                </button>
              </div>
            </form>
          </section>

          {/* Right Side Panel */}
          <aside className="xl:col-span-4 flex flex-col gap-6">
            {/* Task Preview Card */}
            <section className="bg-light-surface-card rounded-xl border border-outline-subtle shadow-sm p-6 flex flex-col gap-4" aria-labelledby="preview-heading">
              <div className="flex items-center justify-between">
                <h2 id="preview-heading" className="font-label text-label-md text-deep-teal">Task preview</h2>
                <span className={`font-label text-label-sm px-2.5 py-0.5 rounded-full ${currentPriority.badge}`}>{currentPriority.value}</span>
              </div>
              <div className="p-4 rounded-lg bg-light-surface-subtle flex flex-col gap-3">
                <h3 className="font-headline text-title-md text-deep-teal">{title || "Untitled task"}</h3>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {assignee ? (
                      <>
                        <span className="font-body text-body-sm text-deep-teal truncate">{assignee.name}</span>
                      </>
                    ) : (
                      <span className="font-body text-body-sm text-text-muted">Not assigned</span>
                    )}
                  </div>
                  <div className="inline-flex items-center gap-1 text-text-muted">
                    <span className="material-symbols-outlined text-body-md">event</span>
                    <span className="font-label text-label-sm">{dueDate || "No date"}</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Friendly Tip Card */}
            <section className="rounded-xl bg-teal-tint border border-outline-subtle p-5 flex items-start gap-3.5" aria-label="Productivity tip">
              <div className="w-9 h-9 rounded-md bg-light-surface-card text-light-primary flex items-center justify-center shrink-0 shadow-sm">
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">lightbulb</span>
              </div>
              <div className="flex flex-col gap-1">
                <p className="font-label text-label-md text-deep-teal">Quick tip</p>
                <p className="font-body text-body-sm text-on-teal-tint text-pretty">
                  Tasks with clear descriptions get completed 2x faster.
                </p>
              </div>
            </section>
          </aside>

        </div>
      </main>
    </div>
  </div>

  



    </>
  );
}
