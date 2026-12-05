/* ============================================================
   API client: all backend calls go through here.

   The backend location comes from VITE_API_URL:
     development -> leave it unset, Vite proxies "/api" to :3000
     production  -> your Render web service URL (see .env.example)

   Every request automatically carries the login token, and a 401
   tells the app to drop the session and show the login page.
   ============================================================ */

const BASE_URL = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const TOKEN_KEY = 'jobtracker.token';

if (import.meta.env.PROD && !BASE_URL) {
  console.warn(
    '[api] VITE_API_URL is not set - API calls will hit the same origin ' +
    'as this static site and will 404. Set it before running "npm run build".'
  );
}

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage can be blocked by the browser; the app still works, just not across reloads */
  }
}

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  if (auth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    // Render's free tier sleeps; the first request can time out.
    throw new Error('Cannot reach the server. It may be waking up - please try again.');
  }

  if (res.status === 401 && auth) {
    setToken(null);
    window.dispatchEvent(new Event('jobtracker:unauthorized'));
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const error = new Error(data.error || `Request failed with status ${res.status}`);
    error.status = res.status;
    error.details = data.details;
    throw error;
  }

  if (res.status === 204) return null; // DELETE returns nothing
  return res.json();
}

/* ---------------- jobs ---------------- */

// GET /api/jobs  (optional ?status=applied)
export function fetchJobs(status) {
  const query = status ? `?status=${encodeURIComponent(status)}` : '';
  return request(`/api/jobs${query}`);
}

// POST /api/jobs
export function createJob(job) {
  return request('/api/jobs', { method: 'POST', body: job });
}

// PUT /api/jobs/:id
export function updateJob(id, job) {
  return request(`/api/jobs/${id}`, { method: 'PUT', body: job });
}

// DELETE /api/jobs/:id
export function deleteJob(id) {
  return request(`/api/jobs/${id}`, { method: 'DELETE' });
}

/* ---------------- authentication ---------------- */

// POST /api/auth/register  -> { token, user }
export function registerUser(details) {
  return request('/api/auth/register', { method: 'POST', body: details, auth: false });
}

// POST /api/auth/login  -> { token, user }
export function loginUser(credentials) {
  return request('/api/auth/login', { method: 'POST', body: credentials, auth: false });
}

// GET /api/auth/me  -> { user }
export function fetchMe() {
  return request('/api/auth/me');
}

/* ---------------- admin ---------------- */

// GET /api/auth/users
export function fetchUsers() {
  return request('/api/auth/users');
}

// PATCH /api/auth/users/:id/role
export function setUserRole(id, role) {
  return request(`/api/auth/users/${id}/role`, { method: 'PATCH', body: { role } });
}

// DELETE /api/auth/users/:id
export function deleteUser(id) {
  return request(`/api/auth/users/${id}`, { method: 'DELETE' });
}
