/**
 * One job application in the list. It doesn't call the API itself – it tells
 * its parent what happened through callback props (onStatusChange, onDelete).
 * This "data down, events up" pattern is how React components communicate.
 */
import { Link } from 'react-router';
import {
  Banknote,
  BriefcaseBusiness,
  CalendarDays,
  ExternalLink,
  MapPin,
  Pencil,
  Trash2,
} from 'lucide-react';
import Card from '../ui/Card';
import CompanyAvatar from '../ui/CompanyAvatar';
import StatusSelect from './StatusSelect';
import { formatDate } from '../../utils/dates';

function Detail({ icon: Icon, children }) {
  return (
    <li className="flex min-w-0 items-center gap-1.5">
      <Icon className="size-4 shrink-0 text-slate-400" aria-hidden="true" />
      <span className="truncate">{children}</span>
    </li>
  );
}

export default function JobCard({ job, isUpdatingStatus, onStatusChange, onDelete }) {
  return (
    <Card className="flex flex-col p-5 transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <CompanyAvatar name={job.company} />
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-slate-900" title={job.position}>
              {job.position}
            </h3>
            <p className="truncate text-sm text-slate-500" title={job.company}>
              {job.company}
            </p>
          </div>
        </div>
        <StatusSelect
          value={job.status}
          disabled={isUpdatingStatus}
          onChange={(status) => onStatusChange(job, status)}
          label={`Status for ${job.position} at ${job.company}`}
        />
      </div>

      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-slate-600">
        <Detail icon={MapPin}>{job.location || 'Location not set'}</Detail>
        <Detail icon={BriefcaseBusiness}>{job.jobType}</Detail>
        <Detail icon={CalendarDays}>{formatDate(job.appliedDate)}</Detail>
        <Detail icon={Banknote}>{job.salary || 'Salary not set'}</Detail>
      </ul>

      {job.notes && (
        <p
          className="mt-4 line-clamp-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600"
          title={job.notes}
        >
          {job.notes}
        </p>
      )}

      {/* mt-auto pushes the footer to the bottom so cards in a row line up */}
      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
          {job.jobLink ? (
            <a
              href={job.jobLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm font-medium text-indigo-600 hover:text-indigo-500"
            >
              View posting
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          ) : (
            <span className="text-sm text-slate-400">No link</span>
          )}

          <div className="flex gap-1">
            <Link
              to={`/jobs/${job.id}/edit`}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              aria-label={`Edit ${job.position} at ${job.company}`}
              title="Edit"
            >
              <Pencil className="size-4" />
            </Link>
            <button
              type="button"
              onClick={() => onDelete(job)}
              className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
              aria-label={`Delete ${job.position} at ${job.company}`}
              title="Delete"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}
