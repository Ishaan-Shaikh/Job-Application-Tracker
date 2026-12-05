# Job Tracker API

REST API for the Job Application Tracker, built with **Node.js + Express**.
Supports CRUD, JWT authentication, per-user data, an admin role, request
validation, centralized error handling, and is tested with Postman.

## Run
```
npm install
npm start          # http://localhost:3000
npm run dev        # same, but restarts when files change
```
Needs Node 18+. Without a database configured, data is saved in `data/jobs.json`
(created on first run with 4 sample jobs). Set `DATABASE_URL` to store jobs in
Postgres instead - see [Database](#database-postgres) below.

## Endpoints

| Method | URL | Description | Success |
|---|---|---|---|
| GET | `/api/health` | Check the API is running | 200 |
| POST | `/api/auth/register` | Create an account | 201 |
| POST | `/api/auth/login` | Log in | 200 |
| GET | `/api/auth/me` | Current account (auth) | 200 |
| GET | `/api/auth/users` | List accounts (admin) | 200 |
| PATCH | `/api/auth/users/:id/role` | Change a role (admin) | 200 |
| DELETE | `/api/auth/users/:id` | Delete an account (admin) | 204 |
| GET | `/api/jobs` | List jobs, optional `?status=applied` (auth) | 200 |
| GET | `/api/jobs/:id` | Get one job (auth) | 200 |
| POST | `/api/jobs` | Create a job (auth) | 201 |
| PUT | `/api/jobs/:id` | Replace a job's data (auth) | 200 |
| DELETE | `/api/jobs/:id` | Delete a job (auth) | 204 |

Every `/api/jobs` route needs a token:

```
Authorization: Bearer <token>
```

## Authentication & roles

- The **first account registered becomes the admin**; every later signup is a user.
- Users only see and edit **their own** applications. Admins see everyone's.
- Passwords are hashed with bcrypt and the hash never leaves the server.
- Tokens are JWTs, valid for 7 days by default (`JWT_EXPIRES_IN`).
- The account is re-read on every request, so deleting a user or changing a
  role takes effect immediately instead of waiting for the token to expire.

| Variable | Required | Description |
|---|---|---|
| `JWT_SECRET` | in production | Token signing key. The API refuses to start in production without it. |
| `JWT_EXPIRES_IN` | no | Token lifetime, default `7d` |
| `DATABASE_URL` | no | Postgres; unset falls back to `data/*.json` |

### Job fields
| Field | Rules |
|---|---|
| `title` | required, text, max 100 |
| `company` | required, text, max 100 |
| `status` | `applied` / `interview` / `offer` / `rejected` (default `applied`) |
| `location` | optional, text, max 100 |
| `date` | optional, `YYYY-MM-DD` and a real date (default today) |
| `notes` | optional, text, max 500 |

### Error responses
```json
{ "error": "Validation failed",
  "details": [ { "field": "title", "message": "title is required" } ] }
```
| Status | When |
|---|---|
| 400 | invalid body, invalid JSON, invalid `?status=`, weak password |
| 401 | missing/invalid token, or wrong email/password |
| 403 | logged in but not an admin |
| 404 | job/user not found, unknown route, or someone else's job |
| 409 | email already registered |
| 500 | unexpected server error |

## Test with Postman
1. Start the API (`npm start`).
2. Postman -> **Import** -> `postman/JobTracker.postman_collection.json`.
3. Right-click the collection -> **Run collection** -> **Run**.
   (Run in order: "Create" saves `{{jobId}}` for the requests after it.)

> The job requests now require a login. Call `POST /api/auth/login` first, then
> add the returned token under the collection's **Authorization** tab as a
> **Bearer Token**, or every job request returns 401.

## Database (Postgres)

The API supports two storage backends, chosen by the `DATABASE_URL` variable:

| `DATABASE_URL` | Storage | Use |
|---|---|---|
| not set | `data/jobs.json` | local development |
| set | Postgres | Render (production) |

The `jobs` table is created automatically on the first request, and the four
sample jobs are inserted only when the table is brand new. No migration or
`psql` step is needed.

On Render:
1. Create a **Postgres** instance in the **same region** as the web service.
2. Copy its **Internal Database URL** (`Database -> Connect`).
3. Add it to the web service as `DATABASE_URL`.
4. Redeploy.

Locally you can point `DATABASE_URL` at any Postgres, e.g. a Docker container,
if you want to test against a real database.

## Project structure
```
server.js                           starts the server
src/app.js                          middleware + routes + error handlers
src/routes/auth.js                  register / login / admin routes
src/routes/jobs.js                  URL -> controller function
src/controllers/authController.js   accounts, bcrypt, JWT issuing
src/controllers/jobsController.js   CRUD logic + ownership checks
src/middleware/auth.js              requireAuth / requireAdmin
src/middleware/validateAuth.js      email / password / role validation
src/middleware/validateJob.js       job request validation
src/middleware/errorHandler.js      404 + error responses
src/auth/tokens.js                  sign + verify JWTs
src/store.js                        picks Postgres or JSON based on DATABASE_URL
src/stores/pgStore.js               Postgres backend (users + jobs tables)
src/stores/jsonStore.js             JSON-file backend for local development
src/stores/seed.js                  sample jobs shared by both backends
postman/                            exported Postman collection
```

## Deploy checklist (Render)

1. `JWT_SECRET` = a long random string
   (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
2. `DATABASE_URL` = the Postgres **Internal Database URL**
3. `NODE_ENV` = `production`
4. Redeploy, then open `/api/health` and confirm `"storage":"postgres"`.
