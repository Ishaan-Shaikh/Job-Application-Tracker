/* ============================================================
   API client: all backend calls go through here.
   In development, Vite proxies "/api" -> http://localhost:3000
   (see vite.config.js), so frontend can use relative URLs
   like "/api/jobs".
   ============================================================ */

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
  const res = await fetch(`/api/jobs${query}`);
  return handleResponse(res);
}

// POST /api/jobs
export async function createJob(job) {
  const res = await fetch('/api/jobs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(job),
  });
  return handleResponse(res);
}

// PUT /api/jobs/:id
export async function updateJob(id, job) {
  const res = await fetch(`/api/jobs/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(job),
  });
  return handleResponse(res);
}

// DELETE /api/jobs/:id
export async function deleteJob(id) {
  const res = await fetch(`/api/jobs/${id}`, { method: 'DELETE' });
  return handleResponse(res);
}
