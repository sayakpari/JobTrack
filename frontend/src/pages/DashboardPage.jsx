/**
 * Dashboard: totals per status, a status breakdown chart, applications per
 * month, and the most recent applications.
 */
import { Link } from 'react-router';
import { BriefcaseBusiness, Plus } from 'lucide-react';
import { fetchJobs, fetchJobStats } from '../api/jobsApi';
import { useApi } from '../hooks/useApi';
import { JOB_STATUSES, STATUS_STYLES } from '../constants/jobOptions';
import PageHeader from '../components/ui/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import LoadingState from '../components/ui/LoadingState';
import ErrorState from '../components/ui/ErrorState';
import EmptyState from '../components/ui/EmptyState';
import StatCard from '../components/dashboard/StatCard';
import StatusChart from '../components/dashboard/StatusChart';
import MonthlyChart from '../components/dashboard/MonthlyChart';
import RecentApplications from '../components/dashboard/RecentApplications';

const RECENT_COUNT = 5;

const STAT_LABELS = {
  Applied: 'Applied',
  Interview: 'Interviews',
  Rejected: 'Rejected',
  Selected: 'Selected',
};

export default function DashboardPage() {
  const stats = useApi((signal) => fetchJobStats(signal), []);
  const recent = useApi((signal) => fetchJobs({ sort: 'newest' }, signal), []);

  const addButton = (
    <Button as={Link} to="/jobs/new">
      <Plus className="size-4" aria-hidden="true" />
      Add Application
    </Button>
  );

  const header = (
    <PageHeader title="Dashboard" description="An overview of your job search." actions={addButton} />
  );

  if (stats.loading && !stats.data) {
    return (
      <>
        {header}
        <LoadingState message="Loading your dashboard..." />
      </>
    );
  }

  if (stats.error) {
    return (
      <>
        {header}
        <Card>
          <ErrorState title="Could not load dashboard" message={stats.error.message} onRetry={stats.reload} />
        </Card>
      </>
    );
  }

  const { total, byStatus, monthly } = stats.data;
  const percentOfTotal = (count) =>
    total ? `${Math.round((count / total) * 100)}% of total` : 'No applications yet';

  return (
    <>
      {header}

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Applications"
          value={total}
          icon={BriefcaseBusiness}
          iconClassName="bg-indigo-100 text-indigo-600"
          footnote="All time"
          to="/jobs"
        />
        {JOB_STATUSES.map((status) => (
          <StatCard
            key={status}
            label={STAT_LABELS[status]}
            value={byStatus[status]}
            icon={STATUS_STYLES[status].icon}
            iconClassName={STATUS_STYLES[status].iconBox}
            footnote={percentOfTotal(byStatus[status])}
            to={`/jobs?status=${status}`}
          />
        ))}
      </div>

      {total === 0 ? (
        <Card className="mt-6">
          <EmptyState
            title="No applications yet"
            description="Add your first job application to start seeing statistics here."
            action={addButton}
          />
        </Card>
      ) : (
        <>
          {/* Charts */}
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="p-6">
              <h2 className="text-base font-semibold text-slate-900">Status breakdown</h2>
              <p className="mb-5 text-sm text-slate-500">Where your applications stand right now</p>
              <StatusChart byStatus={byStatus} total={total} />
            </Card>
            <Card className="p-6">
              <h2 className="text-base font-semibold text-slate-900">Applications per month</h2>
              <p className="mb-5 text-sm text-slate-500">Last 6 months, by application date</p>
              <MonthlyChart monthly={monthly} />
            </Card>
          </div>

          {/* Recent applications */}
          <Card className="mt-6 p-6">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">Recent applications</h2>
              <Link to="/jobs" className="text-sm font-semibold text-indigo-600 hover:text-indigo-500">
                View all →
              </Link>
            </div>
            {recent.error ? (
              <ErrorState message={recent.error.message} onRetry={recent.reload} />
            ) : recent.data ? (
              <RecentApplications jobs={recent.data.slice(0, RECENT_COUNT)} />
            ) : (
              <LoadingState />
            )}
          </Card>
        </>
      )}
    </>
  );
}
