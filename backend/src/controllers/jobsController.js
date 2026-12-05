import { randomUUID } from 'node:crypto';
import { listJobs, getJobById, insertJob, replaceJob, deleteJobById } from '../store.js';
import { HttpError } from '../middleware/errorHandler.js';
import { STATUSES } from '../middleware/validateJob.js';

// Express 5 automatically forwards errors thrown inside async functions
// to the error handler, so no try/catch is needed here.

// Loads a job only if the current user may touch it.
// Someone else's job answers 404 instead of 403, so the API does not
// reveal that the id exists at all.
async function findAccessibleJob(req) {
  const job = await getJobById(req.params.id);
  const forbidden = job && req.user.role !== 'admin' && job.userId !== req.user.id;

  if (!job || forbidden) {
    throw new HttpError(404, `Job with id '${req.params.id}' not found`);
  }
  return job;
}

// GET /api/jobs  (optional filter: /api/jobs?status=applied)
// Users only ever see their own jobs; admins see everyone's.
export async function getJobs(req, res) {
  const scope = req.user.role === 'admin' ? null : req.user.id;
  let jobs = await listJobs(scope);

  const { status } = req.query;
  if (status) {
    if (!STATUSES.includes(status)) {
      throw new HttpError(400, `status filter must be one of: ${STATUSES.join(', ')}`);
    }
    jobs = jobs.filter(job => job.status === status);
  }

  res.json(jobs);
}

// GET /api/jobs/:id
export async function getJob(req, res) {
  res.json(await findAccessibleJob(req));
}

// POST /api/jobs   (body already validated by validateJob)
export async function createJob(req, res) {
  const job = await insertJob({
    ...req.body,
    id: randomUUID(),
    userId: req.user.id,   // the owner is always the caller
  });

  res.status(201).location(`/api/jobs/${job.id}`).json(job);
}

// PUT /api/jobs/:id   (replaces the job's data, keeps its id and owner)
export async function updateJob(req, res) {
  await findAccessibleJob(req);
  res.json(await replaceJob(req.params.id, req.body));
}

// DELETE /api/jobs/:id
export async function deleteJob(req, res) {
  await findAccessibleJob(req);
  await deleteJobById(req.params.id);

  res.status(204).end();   // 204 = success, nothing to send back
}
