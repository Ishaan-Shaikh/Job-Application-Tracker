# Job Tracker API

REST API for the Job Application Tracker, built with **Node.js + Express**.
Supports CRUD, request validation, centralized error handling, and is tested with Postman.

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
| GET | `/api/jobs` | List all jobs (optional `?status=applied`) | 200 |
| GET | `/api/jobs/:id` | Get one job | 200 |
| POST | `/api/jobs` | Create a job | 201 |
| PUT | `/api/jobs/:id` | Replace a job's data | 200 |
| DELETE | `/api/jobs/:id` | Delete a job | 204 |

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
| 400 | invalid body, invalid JSON, invalid `?status=` |
| 404 | job id not found, or unknown route |
| 500 | unexpected server error |

## Test with Postman
1. Start the API (`npm start`).
2. Postman -> **Import** -> `postman/JobTracker.postman_collection.json`.
3. Right-click the collection -> **Run collection** -> **Run**.
   (Run in order: "Create" saves `{{jobId}}` for the requests after it.)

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
src/routes/jobs.js                  URL -> controller function
src/controllers/jobsController.js   CRUD logic
src/middleware/validateJob.js       request validation
src/middleware/errorHandler.js      404 + error responses
src/store.js                        picks Postgres or JSON based on DATABASE_URL
src/stores/pgStore.js               Postgres backend (creates + seeds table)
src/stores/jsonStore.js             JSON-file backend for local development
src/stores/seed.js                  sample jobs shared by both backends
postman/                            exported Postman collection
```
