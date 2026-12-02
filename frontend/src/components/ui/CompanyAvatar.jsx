/** Rounded square with the company's first letter. */
export default function CompanyAvatar({ name }) {
  return (
    <div
      className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-sm font-bold text-indigo-700"
      aria-hidden="true"
    >
      {name.charAt(0).toUpperCase()}
    </div>
  );
}
