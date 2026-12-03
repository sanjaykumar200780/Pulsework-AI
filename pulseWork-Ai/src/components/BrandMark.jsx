export default function BrandMark({ size = "default" }) {
  const sizeClasses = size === "small" ? "h-8 w-8 rounded-lg" : "h-9 w-9 rounded-xl";
  const iconClasses = size === "small" ? "h-4 w-4" : "h-5 w-5";

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center bg-gradient-to-br from-[#786CF0] to-[#584AC7] text-white shadow-[0_8px_18px_rgba(88,74,199,0.28)] ${sizeClasses}`}
    >
      <svg
        className={iconClasses}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M5 17.5v-4M10 17.5v-8M15 17.5v-11" />
        <path d="m4.5 10 4.5-3 4 2 5.5-5" />
        <path d="M15.5 4H19v3.5" />
      </svg>
    </span>
  );
}
