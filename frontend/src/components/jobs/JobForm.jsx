/**
 * Form used by BOTH "Add application" and "Edit application" pages.
 *
 * The parent passes:
 *   initialValues – empty values (add) or the existing job (edit)
 *   onSubmit      – async function that saves the data and may throw an ApiRequestError
 *   submitLabel   – button text
 *
 * Every input is "controlled": its value lives in React state (values), and
 * every keystroke updates that state through handleChange.
 */
import { useState } from 'react';
import { Link } from 'react-router';
import Button from '../ui/Button';
import Card from '../ui/Card';
import FormField, { inputClassName } from '../ui/FormField';
import { FIELD_LIMITS, JOB_STATUSES, JOB_TYPES } from '../../constants/jobOptions';
import { validateJob } from '../../utils/validateJob';
import { todayInputValue } from '../../utils/dates';

export const EMPTY_JOB = {
  company: '',
  position: '',
  location: '',
  salary: '',
  jobType: 'Full-time',
  status: 'Applied',
  appliedDate: '',
  jobLink: '',
  notes: '',
};

/** Turns backend errors [{ field, message }] into { field: message }. */
function toFieldErrors(apiFieldErrors = []) {
  return Object.fromEntries(apiFieldErrors.map(({ field, message }) => [field, message]));
}

export default function JobForm({ initialValues, onSubmit, submitLabel }) {
  const [values, setValues] = useState(() => ({
    ...EMPTY_JOB,
    appliedDate: todayInputValue(),
    ...initialValues,
  }));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((previous) => ({ ...previous, [name]: value }));
    // Clear a field's error as soon as the user edits it.
    if (errors[name]) setErrors((previous) => ({ ...previous, [name]: undefined }));
  }

  async function handleSubmit(event) {
    event.preventDefault(); // stop the browser from reloading the page
    setFormError('');

    const validationErrors = validateJob(values);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      // Move focus to the first invalid field so keyboard users notice it.
      document.getElementById(Object.keys(validationErrors)[0])?.focus();
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      setErrors(toFieldErrors(error.fieldErrors));
      setFormError(error.message || 'Could not save the application.');
      setSubmitting(false);
    }
  }

  /** Props shared by every text input – keeps the JSX below short. */
  const fieldProps = (name) => ({
    id: name,
    name,
    value: values[name],
    onChange: handleChange,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
    className: inputClassName(Boolean(errors[name])),
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card className="p-6">
        {formError && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <FormField id="company" label="Company name" required error={errors.company}>
            <input
              {...fieldProps('company')}
              placeholder="e.g. Acme Corp"
              maxLength={FIELD_LIMITS.company}
              autoFocus
            />
          </FormField>

          <FormField id="position" label="Job title" required error={errors.position}>
            <input
              {...fieldProps('position')}
              placeholder="e.g. Frontend Developer"
              maxLength={FIELD_LIMITS.position}
            />
          </FormField>

          <FormField id="location" label="Location" error={errors.location}>
            <input
              {...fieldProps('location')}
              placeholder="e.g. Bengaluru / Remote"
              maxLength={FIELD_LIMITS.location}
            />
          </FormField>

          <FormField
            id="salary"
            label="Salary"
            error={errors.salary}
            hint="Any format, e.g. ₹12 LPA or $80k–$95k"
          >
            <input {...fieldProps('salary')} placeholder="e.g. ₹12 LPA" maxLength={FIELD_LIMITS.salary} />
          </FormField>

          <FormField id="jobType" label="Job type" error={errors.jobType}>
            <select {...fieldProps('jobType')}>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="status" label="Status" error={errors.status}>
            <select {...fieldProps('status')}>
              {JOB_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </FormField>

          <FormField id="appliedDate" label="Application date" required error={errors.appliedDate}>
            <input type="date" {...fieldProps('appliedDate')} />
          </FormField>

          <FormField id="jobLink" label="Job link" error={errors.jobLink}>
            <input
              type="url"
              {...fieldProps('jobLink')}
              placeholder="https://company.com/careers/123"
              maxLength={FIELD_LIMITS.jobLink}
            />
          </FormField>

          <FormField
            id="notes"
            label="Notes"
            error={errors.notes}
            hint={`${values.notes.length}/${FIELD_LIMITS.notes} characters`}
            className="md:col-span-2"
          >
            <textarea
              {...fieldProps('notes')}
              rows={4}
              placeholder="Recruiter name, interview dates, follow-ups..."
              maxLength={FIELD_LIMITS.notes}
            />
          </FormField>
        </div>
      </Card>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" as={Link} to="/jobs">
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </Button>
      </div>
    </form>
  );
}
