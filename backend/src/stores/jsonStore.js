/* ============================================================
   JSON-file backend: keeps jobs in data/jobs.json.

   Used when DATABASE_URL is not set, i.e. for local development.
   Implements the same five functions as pgStore.js.
   ============================================================ */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEED_JOBS } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'jobs.json');

async function readAll() {
  if (!existsSync(DATA_FILE)) {
    await writeAll(SEED_JOBS);   // first run: create the file with sample data
    return [...SEED_JOBS];
  }
  const text = await readFile(DATA_FILE, 'utf-8');
  return JSON.parse(text);
}

async function writeAll(jobs) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(jobs, null, 2));
}

export async function listJobs() {
  return readAll();
}

export async function getJobById(id) {
  const jobs = await readAll();
  return jobs.find(job => job.id === id) ?? null;
}

export async function insertJob(job) {
  const jobs = await readAll();
  jobs.push(job);
  await writeAll(jobs);
  return job;
}

export async function replaceJob(id, data) {
  const jobs = await readAll();
  const index = jobs.findIndex(job => job.id === id);
  if (index === -1) return null;

  jobs[index] = { id, ...data };
  await writeAll(jobs);
  return jobs[index];
}

export async function deleteJobById(id) {
  const jobs = await readAll();
  const index = jobs.findIndex(job => job.id === id);
  if (index === -1) return false;

  jobs.splice(index, 1);
  await writeAll(jobs);
  return true;
}
