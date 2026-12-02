/**
 * Dropdown styled like a status badge – lets users change an application's
 * status directly from the list.
 */
import { ChevronDown } from 'lucide-react';
import { JOB_STATUSES, STATUS_STYLES } from '../../constants/jobOptions';

export default function StatusSelect({ value, onChange, disabled = false, label }) {
  const style = STATUS_STYLES[value] ?? STATUS_STYLES.Applied;

  return (
    <div className="relative inline-flex">
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        aria-label={label}
        className={`appearance-none rounded-full py-1 pr-7 pl-3 text-xs font-semibold ring-1 ring-inset focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:cursor-wait disabled:opacity-60 ${style.badge}`}
      >
        {JOB_STATUSES.map((status) => (
          <option key={status} value={status}>
            {status}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 opacity-70"
        aria-hidden="true"
      />
    </div>
  );
}
