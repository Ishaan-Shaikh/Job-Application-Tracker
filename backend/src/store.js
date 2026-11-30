/* ============================================================
   Data layer entry point.

   DATABASE_URL set    -> Postgres (Render managed database)
   DATABASE_URL unset  -> data/jobs.json (local development)

   The controller only ever sees these five functions, so it does
   not care which backend is in use.
   ============================================================ */
import * as jsonStore from './stores/jsonStore.js';
import * as pgStore from './stores/pgStore.js';

export const usingPostgres = Boolean(process.env.DATABASE_URL);

const store = usingPostgres ? pgStore : jsonStore;

export const listJobs = store.listJobs;
export const getJobById = store.getJobById;
export const insertJob = store.insertJob;
export const replaceJob = store.replaceJob;
export const deleteJobById = store.deleteJobById;
