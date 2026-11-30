/* ============================================================
   API client: all backend calls go through here.

   The backend location comes from VITE_API_URL:

     development  -> leave it unset. Relative "/api/..." URLs are
                     proxied to http://localhost:3000 by Vite
                     (see vite.config.js).
     production   -> set it to your Render web service URL, e.g.
                     VITE_API_URL=https://job-tracker-api.onrender.com

   On GitHub Pages the frontend and the API are different origins,
   so a relative URL would resolve against ishaan-shaikh.github.io
   and 404. See .env.example.
   ============================================================ */

// Empty in development, so the Vite proxy keeps working unchanged.
// Trailing slashes are stripped so "https://api.example.com/" is safe.
const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

if (import.meta.env.PROD && !BASE_URL) {
  console.warn(
    '[api] VITE_API_URL is not set - API calls will hit the same origin ' +
    'as this static site and will 404. Set it before running "npm run build".'
  );
}

async function handleResponse(res) {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  if (res.status === 204) return null; // DELETE returns nothing
  return res.json();
}

// GET /api/jobs  (optional ?status=applied)
export async function fetchJobs(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  const res = await fetch(`${BASE_URL}/api/jobs${query}`);
  return handleResponse(res);
}

// POST /api/jobs
export async function createJob(job) {
  const res = await fetch(`${BASE_URL}/api/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(job),
  });
  return handleResponse(res);
}

// PUT /api/jobs/:id
export async function updateJob(id, job) {
  const res = await fetch(`${BASE_URL}/api/jobs/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(job),
  });
  return handleResponse(res);
}

// DELETE /api/jobs/:id
export async function deleteJob(id) {
  const res = await fetch(`${BASE_URL}/api/jobs/${id}`, { method: 'DELETE' });
  return handleResponse(res);
}
