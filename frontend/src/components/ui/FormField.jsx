/**
 * Label + input + error message wrapper for form fields.
 * The input itself is passed as children so this works for <input>, <select> and <textarea>.
 */

/** Shared input classes; red border when the field has an error. */
export function inputClassName(hasError) {
  const base =
    'block w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 ' +
    'focus:outline-none focus:ring-2 disabled:bg-slate-50';
  return hasError
    ? `${base} border-rose-400 focus:border-rose-500 focus:ring-rose-500/20`
    : `${base} border-slate-300 focus:border-indigo-500 focus:ring-indigo-500/20`;
}

export default function FormField({ id, label, required = false, error, hint, className = '', children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
        {required && (
          <span className="ml-0.5 text-rose-500" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-rose-600">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      )}
    </div>
  );
}
