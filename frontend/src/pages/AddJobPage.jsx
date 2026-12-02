import { useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { createJob } from '../api/jobsApi';
import PageHeader from '../components/ui/PageHeader';
import JobForm from '../components/jobs/JobForm';

export default function AddJobPage() {
  const navigate = useNavigate();

  async function handleCreate(values) {
    const job = await createJob(values); // errors are shown by JobForm
    toast.success(`Added ${job.position} at ${job.company}`);
    navigate('/jobs');
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Add Application" description="Keep track of a job you've applied for." />
      <JobForm onSubmit={handleCreate} submitLabel="Add Application" />
    </div>
  );
}
