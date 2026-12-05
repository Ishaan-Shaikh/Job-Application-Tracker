/* ============================================================
   JSON-file backend: keeps jobs and users in data/*.json.

   Used when DATABASE_URL is not set, i.e. for local development.
   Implements the same functions as pgStore.js.

   NOTE: data/users.json holds password hashes and is git-ignored.
   ============================================================ */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEED_JOBS } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const JOBS_FILE = path.join(DATA_DIR, 'jobs.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

async function readJson(file, fallback) {
  if (!existsSync(file)) return fallback;
  const text = await readFile(file, 'utf-8');
  return JSON.parse(text);
}

async function writeJson(file, value) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(file, JSON.stringify(value, null, 2));
}

const readJobs = () => readJson(JOBS_FILE, null);
const readUsers = () => readJson(USERS_FILE, []);

async function readAllJobs() {
  const jobs = await readJobs();
  if (jobs) return jobs;

  await writeJson(JOBS_FILE, SEED_JOBS);   // first run: create with sample data
  return [...SEED_JOBS];
}

function publicUser({ passwordHash, ...rest }) {
  return rest;
}

/* ---------------- jobs ---------------- */

// userId = null means "every job" (admin view).
export async function listJobs(userId = null) {
  const jobs = await readAllJobs();
  if (!userId) return jobs;
  return jobs.filter(job => job.userId === userId);
}

export async function getJobById(id) {
  const jobs = await readAllJobs();
  return jobs.find(job => job.id === id) ?? null;
}

export async function insertJob(job) {
  const jobs = await readAllJobs();
  jobs.push(job);
  await writeJson(JOBS_FILE, jobs);
  return job;
}

// The owner is never changed by an update.
export async function replaceJob(id, data) {
  const jobs = await readAllJobs();
  const index = jobs.findIndex(job => job.id === id);
  if (index === -1) return null;

  jobs[index] = { ...jobs[index], ...data, id };
  await writeJson(JOBS_FILE, jobs);
  return jobs[index];
}

export async function deleteJobById(id) {
  const jobs = await readAllJobs();
  const index = jobs.findIndex(job => job.id === id);
  if (index === -1) return false;

  jobs.splice(index, 1);
  await writeJson(JOBS_FILE, jobs);
  return true;
}

/* ---------------- users ---------------- */

export async function countUsers() {
  return (await readUsers()).length;
}

export async function listUsers() {
  return (await readUsers()).map(publicUser);
}

export async function getUserById(id) {
  const user = (await readUsers()).find(u => u.id === id);
  return user ? publicUser(user) : null;
}

// Includes the hash, so only the login flow should call this.
export async function getUserByEmail(email) {
  return (await readUsers()).find(u => u.email === email) ?? null;
}

export async function insertUser(user) {
  const users = await readUsers();
  users.push(user);
  await writeJson(USERS_FILE, users);
  return publicUser(user);
}

export async function updateUserRole(id, role) {
  const users = await readUsers();
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return null;

  users[index] = { ...users[index], role };
  await writeJson(USERS_FILE, users);
  return publicUser(users[index]);
}

export async function deleteUserById(id) {
  const users = await readUsers();
  const index = users.findIndex(u => u.id === id);
  if (index === -1) return false;

  users.splice(index, 1);
  await writeJson(USERS_FILE, users);

  const jobs = await readAllJobs();
  await writeJson(JOBS_FILE, jobs.filter(job => job.userId !== id));
  return true;
}

// Gives the sample jobs (which have no owner) to the first admin.
export async function claimOrphanJobs(userId) {
  const jobs = await readAllJobs();
  let changed = 0;

  for (const job of jobs) {
    if (!job.userId) {
      job.userId = userId;
      changed++;
    }
  }

  if (changed > 0) await writeJson(JOBS_FILE, jobs);
  return changed;
}
