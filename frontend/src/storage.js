/* ============================================================
   Data layer: loads/saves jobs through the Job Tracker REST API.
   All requests go to "/api/jobs", which Vite proxies to the
   Express backend during development (see vite.config.js).
   ============================================================ */

import { fetchJobs, createJob, updateJob, deleteJob } from './api.js';

// Loads the job list from the backend (GET /api/jobs, optional ?status=)
export async function loadJobs(status) {
  return fetchJobs(status);
}

// Sends a job to the backend:
//   - POST /api/jobs            -> new job (no id)
//   - PUT   /api/jobs/:id       -> update   (job has an id)
export async function saveJobs(job) {
  const { id, ...data } = job;
  if (id) return updateJob(id, data);
  return createJob(data);
}

// Deletes a job through the backend (DELETE /api/jobs/:id)
export async function removeJob(id) {
  return deleteJob(id);
}

export function getStatusClass(status) {
  const map = { applied: 'applied', interview: 'interview', offer: 'offer', rejected: 'rejected' };
  return map[status] || 'applied';
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr + 'T00:00:00');
  if (isNaN(d)) return dateStr;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
