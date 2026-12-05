/* ============================================================
   Data layer entry point.

   DATABASE_URL set    -> Postgres (Render managed database)
   DATABASE_URL unset  -> data/*.json (local development)

   The controllers only ever see these functions, so they do not
   care which backend is in use.
   ============================================================ */
import * as jsonStore from './stores/jsonStore.js';
import * as pgStore from './stores/pgStore.js';

export const usingPostgres = Boolean(process.env.DATABASE_URL);

const store = usingPostgres ? pgStore : jsonStore;

// jobs
export const listJobs = store.listJobs;
export const getJobById = store.getJobById;
export const insertJob = store.insertJob;
export const replaceJob = store.replaceJob;
export const deleteJobById = store.deleteJobById;

// users
export const countUsers = store.countUsers;
export const listUsers = store.listUsers;
export const getUserById = store.getUserById;
export const getUserByEmail = store.getUserByEmail;
export const insertUser = store.insertUser;
export const updateUserRole = store.updateUserRole;
export const deleteUserById = store.deleteUserById;
export const claimOrphanJobs = store.claimOrphanJobs;
