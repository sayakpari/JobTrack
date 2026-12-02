import { Link, useNavigate, useParams } from 'react-router';
import toast from 'react-hot-toast';
import { SearchX } from 'lucide-react';
import { fetchJob, updateJob } from '../api/jobsApi';
import { useApi } from '../hooks/useApi';
import { toDateInputValue } from '../utils/dates';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import JobForm, { EMPTY_JOB } from '../components/jobs/JobForm';

/** Picks only the editable fields from a job returned by the API. */
function toFormValues(job) {
  const values = Object.fromEntries(Object.keys(EMPTY_JOB).map((key) => [key, job[key] ?? '']));
  values.appliedDate = toDateInputValue(job.appliedDate);
  return values;
}

export default function EditJobPage() {
  const { id } = useParams(); // the ":id" part of /jobs/:id/edit
  const navigate = useNavigate();
  const { data: job, loading, error, reload } = useApi((signal) => fetchJob(id, signal), [id]);

  async function handleUpdate(values) {
    const updated = await updateJob(id, values);
    toast.success(`Updated ${updated.position} at ${updated.company}`);
    navigate('/jobs');
  }

  const header = (
    <PageHeader title="Edit Application" description="Update the details of this application." />
  );

  let content;
  if (loading) {
    content = <LoadingState message="Loading application..." />;
  } else if (error?.status === 404 || error?.status === 400) {
    content = (
      <Card>
        <EmptyState
          icon={SearchX}
          title="Application not found"
          description="It may have been deleted, or the link is incorrect."
          action={
            <Button as={Link} to="/jobs">
              Back to applications
            </Button>
          }
        />
      </Card>
    );
  } else if (error) {
    content = (
      <Card>
        <ErrorState title="Could not load application" message={error.message} onRetry={reload} />
      </Card>
    );
  } else {
    // "key" makes React create a fresh form if a different job is loaded.
    content = (
      <JobForm
        key={job.id}
        initialValues={toFormValues(job)}
        onSubmit={handleUpdate}
        submitLabel="Save Changes"
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {header}
      {content}
    </div>
  );
}
