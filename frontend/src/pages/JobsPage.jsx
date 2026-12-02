/**
 * All applications: search, filter by status, sort, change status, delete.
 *
 * Filter values are stored in the URL (?status=Interview&sort=oldest&search=acme)
 * so they survive a page refresh and dashboard cards can link straight to a filter.
 */
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import toast from 'react-hot-toast';
import { Plus, SearchX } from 'lucide-react';
import { deleteJob, fetchJobs, updateJobStatus } from '../api/jobsApi';
import { useApi } from '../hooks/useApi';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { JOB_STATUSES, SORT_OPTIONS } from '../constants/jobOptions';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import JobFilters from '../components/jobs/JobFilters';
import JobCard from '../components/jobs/JobCard';

const DEFAULT_SORT = SORT_OPTIONS[0].value;

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Ignore invalid values someone may type into the URL.
  const statusParam = searchParams.get('status') ?? '';
  const status = JOB_STATUSES.includes(statusParam) ? statusParam : '';
  const sortParam = searchParams.get('sort');
  const sort = SORT_OPTIONS.some((option) => option.value === sortParam) ? sortParam : DEFAULT_SORT;

  // The text box updates instantly; the API is only called once typing pauses.
  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');
  const search = useDebouncedValue(searchInput.trim());

  const {
    data: jobs,
    loading,
    error,
    reload,
    setData: setJobs,
  } = useApi((signal) => fetchJobs({ search, status, sort }, signal), [search, status, sort]);

  const [updatingJobId, setUpdatingJobId] = useState(null);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  /** Writes a filter into the URL, removing it when empty/default. */
  function updateParam(key, value, defaultValue = '') {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value && value !== defaultValue) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true }
    );
  }

  // Keep the URL in sync with the (debounced) search text.
  useEffect(() => {
    updateParam('search', search);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  async function handleStatusChange(job, newStatus) {
    setUpdatingJobId(job.id);
    try {
      const updated = await updateJobStatus(job.id, newStatus);
      setJobs((current) =>
        current
          .map((item) => (item.id === updated.id ? updated : item))
          // If a status filter is active, the job no longer belongs in this list.
          .filter((item) => !status || item.status === status)
      );
      toast.success(`${updated.company}: status changed to ${updated.status}`);
    } catch (statusError) {
      toast.error(statusError.message);
    } finally {
      setUpdatingJobId(null);
    }
  }

  async function handleConfirmDelete() {
    setDeleting(true);
    try {
      await deleteJob(jobToDelete.id);
      setJobs((current) => current.filter((item) => item.id !== jobToDelete.id));
      toast.success(`Deleted ${jobToDelete.position} at ${jobToDelete.company}`);
      setJobToDelete(null);
    } catch (deleteError) {
      toast.error(deleteError.message);
    } finally {
      setDeleting(false);
    }
  }

  const hasFilters = Boolean(search || status);
  const clearFilters = () => {
    setSearchInput('');
    updateParam('status', '');
  };

  let content;
  if (loading && !jobs) {
    content = <LoadingState message="Loading applications..." />;
  } else if (error) {
    content = (
      <Card>
        <ErrorState title="Could not load applications" message={error.message} onRetry={reload} />
      </Card>
    );
  } else if (jobs.length === 0) {
    content = (
      <Card>
        {hasFilters ? (
          <EmptyState
            icon={SearchX}
            title="No matching applications"
            description="Try a different search term or status filter."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <EmptyState
            title="No applications yet"
            description="Start tracking your job search by adding your first application."
            action={
              <Button as={Link} to="/jobs/new">
                <Plus className="size-4" aria-hidden="true" />
                Add Application
              </Button>
            }
          />
        )}
      </Card>
    );
  } else {
    content = (
      <>
        <p className="mb-4 text-sm text-slate-500" aria-live="polite">
          Showing <span className="font-semibold text-slate-900">{jobs.length}</span>{' '}
          {jobs.length === 1 ? 'application' : 'applications'}
          {loading && ' · updating...'}
        </p>
        <div
          className={`grid grid-cols-1 gap-4 lg:grid-cols-2 2xl:grid-cols-3 ${loading ? 'opacity-60' : ''}`}
        >
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              isUpdatingStatus={updatingJobId === job.id}
              onStatusChange={handleStatusChange}
              onDelete={setJobToDelete}
            />
          ))}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Applications"
        description="Search, filter and manage every job you've applied for."
        actions={
          <Button as={Link} to="/jobs/new">
            <Plus className="size-4" aria-hidden="true" />
            Add Application
          </Button>
        }
      />

      <div className="mb-6">
        <JobFilters
          search={searchInput}
          status={status}
          sort={sort}
          onSearchChange={setSearchInput}
          onStatusChange={(value) => updateParam('status', value)}
          onSortChange={(value) => updateParam('sort', value, DEFAULT_SORT)}
        />
      </div>

      {content}

      <ConfirmDialog
        open={Boolean(jobToDelete)}
        title="Delete application?"
        message={
          jobToDelete
            ? `"${jobToDelete.position}" at ${jobToDelete.company} will be permanently deleted. This cannot be undone.`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setJobToDelete(null)}
      />
    </>
  );
}
