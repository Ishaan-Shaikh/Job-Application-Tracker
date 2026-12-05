# JobTrack – Job Application Tracker

Full-stack job application tracker.

- **Frontend:** React + Vite (HTML5, CSS3, JavaScript)
- **Backend:** Node.js + Express REST API (`backend/`)
- **Storage:** Postgres on Render, JSON files locally
- **Auth:** JWT login with per-user data and an **Admin** / **User** role

Pages: Dashboard, All Jobs, Add/Edit Job, About, plus Login, Register and an
admin-only account management page.

## Run locally
Frontend (in `frontend/`):
```
npm install
npm run dev
```
Open the link shown in the terminal (it ends with `/Job-Application-Tracker/`).
The dev server proxies `/api` to the backend on `localhost:3000`.

Backend (in `backend/`, in a second terminal):
```
npm install
npm run dev
```
No database needed locally: data is stored in `backend/data/*.json`.
**The first account you register becomes the admin.**

## Deploy

Frontend to GitHub Pages:
```
cd frontend
npm run deploy
```
Then on GitHub: Settings → Pages → Source: "Deploy from a branch" → branch `gh-pages` / folder `/ (root)`.

Backend to Render (branch `main`, root directory `backend`):
| Variable | Value |
|---|---|
| `JWT_SECRET` | long random string (required) |
| `DATABASE_URL` | Postgres **Internal Database URL** |
| `NODE_ENV` | `production` |

See `backend/README.md` for the full API and auth documentation.

## Project structure
```
frontend/
  index.html            one HTML page with <div id="root">
  vite.config.js        Vite settings (base = repo name, /api proxy)
  src/main.jsx          React root + router + AuthProvider
  src/App.jsx           Navbar + routes + Footer
  src/api.js            all HTTP calls, attaches the login token
  src/storage.js        job data helpers + date/status formatting
  src/auth/             AuthContext (session) + ProtectedRoute
  src/index.css         all styles (Flexbox + Grid)
  src/components/       Navbar, Footer, StatCard, JobCard
  src/pages/            Dashboard, Jobs, AddJob, About, Login, Register, Admin

backend/
  server.js             starts the Express server
  src/routes/           auth.js, jobs.js
  src/controllers/      authController.js, jobsController.js
  src/middleware/       auth.js, validateAuth.js, validateJob.js, errorHandler.js
  src/auth/tokens.js    signs and verifies JWTs
  src/stores/           pgStore.js, jsonStore.js, seed.js
```
