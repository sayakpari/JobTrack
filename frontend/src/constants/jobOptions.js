/**
 * Allowed values + visual styles for job statuses and types.
 * Keep JOB_STATUSES / JOB_TYPES in sync with backend/src/constants/job.js.
 */
import { CircleCheck, CircleX, MessagesSquare, Send } from 'lucide-react';

export const JOB_STATUSES = ['Applied', 'Interview', 'Rejected', 'Selected'];

export const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
];

// Full class names are written out so Tailwind can find them when building CSS.
// Chart colors were checked to stay distinguishable for colorblind users.
export const STATUS_STYLES = {
  Applied: {
    icon: Send,
    badge: 'bg-sky-50 text-sky-700 ring-sky-600/20',
    iconBox: 'bg-sky-100 text-sky-600',
    dot: 'bg-sky-700',
    color: '#0369a1',
  },
  Interview: {
    icon: MessagesSquare,
    badge: 'bg-amber-50 text-amber-800 ring-amber-600/25',
    iconBox: 'bg-amber-100 text-amber-600',
    dot: 'bg-amber-500',
    color: '#f59e0b',
  },
  Rejected: {
    icon: CircleX,
    badge: 'bg-rose-50 text-rose-700 ring-rose-600/20',
    iconBox: 'bg-rose-100 text-rose-600',
    dot: 'bg-rose-500',
    color: '#f43f5e',
  },
  Selected: {
    icon: CircleCheck,
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    iconBox: 'bg-emerald-100 text-emerald-600',
    dot: 'bg-emerald-600',
    color: '#059669',
  },
};

/** Field length limits – same as the backend. */
export const FIELD_LIMITS = {
  company: 100,
  position: 100,
  location: 100,
  salary: 50,
  jobLink: 500,
  notes: 2000,
};
