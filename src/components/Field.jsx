import { forwardRef, useState } from "react";

// One input box with a label, an icon and an error message.
// Used on the Login, Register and Task pages so we write the design only once.
const Field = forwardRef(function Field(
  { label, icon, error, type = "text", ...rest },
  ref
) {
  const [show, setShow] = useState(false); // for the Show/Hide password button
  const isPassword = type === "password";

  const border = error
    ? "border-2 border-light-error focus:ring-2 focus:ring-light-error/20"
    : "border border-outline focus:border-light-primary focus:ring-2 focus:ring-bright-teal/25";

  return (
    <div className="flex flex-col gap-1.5">
      <label className="font-label text-label-md text-deep-teal">{label}</label>

      <div className="relative flex items-center">
        {icon && (
          <span
            className={`material-symbols-outlined text-title-md absolute left-3.5 pointer-events-none ${
              error ? "text-light-error" : "text-text-muted"
            }`}
          >
            {icon}
          </span>
        )}

        <input
          ref={ref}
          type={isPassword && show ? "text" : type}
          {...rest}
          className={`w-full ${icon ? "pl-10" : "pl-4"} ${
            isPassword ? "pr-16" : "pr-4"
          } py-2.5 rounded-md bg-light-surface-card text-light-on-surface font-body text-body-md placeholder:text-text-muted focus:outline-none transition-colors duration-150 ${border}`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-3 px-1.5 py-1 rounded-sm font-label text-label-sm text-light-primary hover:text-deep-teal"
          >
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>

      {error && (
        <p className="font-body text-body-sm text-light-error flex items-center gap-1">
          <span className="material-symbols-outlined text-body-md">error</span>
          {error}
        </p>
      )}
    </div>
  );
});

export default Field;
