/**
 * Client-side form validation. It mirrors the backend rules so users get
 * instant feedback – but the backend still validates everything, because
 * client-side checks can always be bypassed.
 *
 * Returns an object like { company: 'Company name is required' }.
 * An empty object means the form is valid.
 */
import { FIELD_LIMITS } from '../constants/jobOptions';

const LABELS = {
  company: 'Company name',
  position: 'Job title',
  location: 'Location',
  salary: 'Salary',
  jobLink: 'Job link',
  notes: 'Notes',
};

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export function validateJob(values) {
  const errors = {};

  ['company', 'position'].forEach((field) => {
    if (!values[field].trim()) errors[field] = `${LABELS[field]} is required`;
  });

  Object.entries(FIELD_LIMITS).forEach(([field, max]) => {
    if (!errors[field] && values[field].trim().length > max) {
      errors[field] = `${LABELS[field]} must be at most ${max} characters`;
    }
  });

  if (!values.appliedDate) {
    errors.appliedDate = 'Application date is required';
  }

  const link = values.jobLink.trim();
  if (link && !errors.jobLink && !isValidHttpUrl(link)) {
    errors.jobLink = 'Enter a full URL starting with http:// or https://';
  }

  return errors;
}
