/** List of the most recently applied-to jobs on the dashboard. */
import { Link } from 'react-router';
import StatusBadge from '../ui/StatusBadge';
import CompanyAvatar from '../ui/CompanyAvatar';
import { formatDate } from '../../utils/dates';

export default function RecentApplications({ jobs }) {
  return (
    <ul className="divide-y divide-slate-100">
      {jobs.map((job) => (
        <li key={job.id}>
          <Link
            to={`/jobs/${job.id}/edit`}
            className="-mx-2 flex items-center justify-between gap-4 rounded-lg px-2 py-3 transition hover:bg-slate-50"
          >
            <div className="flex min-w-0 items-center gap-3">
              <CompanyAvatar name={job.company} />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">{job.position}</p>
                <p className="truncate text-sm text-slate-500">{job.company}</p>
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <StatusBadge status={job.status} />
              <span className="text-xs text-slate-500">{formatDate(job.appliedDate)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
