/**
 * App routes. Every page is rendered inside <Layout> (sidebar + content area).
 *
 *   /               Dashboard
 *   /jobs           All applications (search, filter, sort)
 *   /jobs/new       Add application
 *   /jobs/:id/edit  Edit application
 */
import { Routes, Route } from 'react-router';
import Layout from './components/layout/Layout';
import DashboardPage from './pages/DashboardPage';
import JobsPage from './pages/JobsPage';
import AddJobPage from './pages/AddJobPage';
import EditJobPage from './pages/EditJobPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<DashboardPage />} />
        <Route path="jobs" element={<JobsPage />} />
        <Route path="jobs/new" element={<AddJobPage />} />
        <Route path="jobs/:id/edit" element={<EditJobPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
