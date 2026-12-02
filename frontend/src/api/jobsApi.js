/**
 * All calls to the /api/jobs REST endpoints live here, so components never
 * need to know URLs or HTTP methods. Each function returns the useful data.
 */
import { apiRequest } from './client';

/** Builds "?search=x&status=y" while skipping empty values. */
function toQueryString(params = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== '')
  ).toString();
  return query ? `?${query}` : '';
}

export async function fetchJobs({ search, status, sort } = {}, signal) {
  const response = await apiRequest(`/jobs${toQueryString({ search, status, sort })}`, { signal });
  return response.data;
}

export async function fetchJobStats(signal) {
  const response = await apiRequest('/jobs/stats', { signal });
  return response.data;
}

export async function fetchJob(id, signal) {
  const response = await apiRequest(`/jobs/${id}`, { signal });
  return response.data;
}

export async function createJob(job) {
  const response = await apiRequest('/jobs', { method: 'POST', body: job });
  return response.data;
}

export async function updateJob(id, job) {
  const response = await apiRequest(`/jobs/${id}`, { method: 'PUT', body: job });
  return response.data;
}

export async function updateJobStatus(id, status) {
  const response = await apiRequest(`/jobs/${id}/status`, { method: 'PATCH', body: { status } });
  return response.data;
}

export async function deleteJob(id) {
  await apiRequest(`/jobs/${id}`, { method: 'DELETE' });
}
