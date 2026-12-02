/**
 * Allowed values shared by the Mongoose model and the request validators,
 * so the list only lives in one place.
 */
const JOB_STATUSES = ['Applied', 'Interview', 'Rejected', 'Selected'];

const JOB_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];

const SORT_OPTIONS = {
  newest: { appliedDate: -1, createdAt: -1 },
  oldest: { appliedDate: 1, createdAt: 1 },
};

const FIELD_LIMITS = {
  company: 100,
  position: 100,
  location: 100,
  salary: 50,
  jobLink: 500,
  notes: 2000,
};

module.exports = { JOB_STATUSES, JOB_TYPES, SORT_OPTIONS, FIELD_LIMITS };
