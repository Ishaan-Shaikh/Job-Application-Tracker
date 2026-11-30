/* ============================================================
   Postgres backend: used when DATABASE_URL is set (e.g. on Render).

   The table is created automatically the first time it is needed,
   and seeded with the sample jobs only when it is brand new. No
   manual SQL or migration step is required.
   ============================================================ */
import pg from 'pg';
import { SEED_JOBS } from './seed.js';

const { Pool } = pg;

// Render's managed Postgres presents its own CA certificate, which the
// pg driver does not trust by default. Localhost talks plain TCP.
function sslFor(url) {
  if (!url || /localhost|127\.0\.0\.1/.test(url)) return false;
  return { rejectUnauthorized: false };
}

let pool = null;
function getPool() {
  if (!pool) {
    pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: sslFor(process.env.DATABASE_URL),
      max: 5,                      // small pool; Render has a connection limit
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
    });
    pool.on('error', err => console.error('[pg] idle client error:', err.message));
  }
  return pool;
}

// `date` is rendered as text so it never shifts timezone when parsed.
const COLUMNS =
  "id, title, company, status, location, to_char(date, 'YYYY-MM-DD') AS date, notes";

// Runs once per process, even if several requests arrive together.
let ready = null;
function ensureSchema() {
  if (!ready) {
    ready = initSchema().catch(err => {
      ready = null;              // allow a retry on the next request
      throw err;
    });
  }
  return ready;
}

async function initSchema() {
  const db = getPool();

  // Detect a brand-new database before creating the table, so the seed
  // data is only inserted once and not re-added after you delete all jobs.
  const { rows } = await db.query("SELECT to_regclass('public.jobs') AS table_name");
  const isNew = rows[0].table_name === null;

  await db.query(`
    CREATE TABLE IF NOT EXISTS jobs (
      id         text PRIMARY KEY,
      title      varchar(100) NOT NULL,
      company    varchar(100) NOT NULL,
      status     varchar(20)  NOT NULL DEFAULT 'applied'
                 CHECK (status IN ('applied', 'interview', 'offer', 'rejected')),
      location   varchar(100),
      date       date,
      notes      varchar(500),
      created_at timestamptz  NOT NULL DEFAULT now()
    )
  `);

  if (isNew) {
    for (const job of SEED_JOBS) {
      await db.query(
        `INSERT INTO jobs (id, title, company, status, location, date, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO NOTHING`,
        [job.id, job.title, job.company, job.status, job.location, job.date, job.notes]
      );
    }
    console.log('[pg] created jobs table and inserted sample data');
  }
}

export async function listJobs() {
  await ensureSchema();
  const { rows } = await getPool().query(
    `SELECT ${COLUMNS} FROM jobs ORDER BY created_at, id`
  );
  return rows;
}

export async function getJobById(id) {
  await ensureSchema();
  const { rows } = await getPool().query(
    `SELECT ${COLUMNS} FROM jobs WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function insertJob(job) {
  await ensureSchema();
  const { rows } = await getPool().query(
    `INSERT INTO jobs (id, title, company, status, location, date, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING ${COLUMNS}`,
    [job.id, job.title, job.company, job.status, job.location ?? null, job.date || null, job.notes ?? null]
  );
  return rows[0];
}

export async function replaceJob(id, data) {
  await ensureSchema();
  const { rows } = await getPool().query(
    `UPDATE jobs
        SET title = $2, company = $3, status = $4,
            location = $5, date = $6, notes = $7
      WHERE id = $1
      RETURNING ${COLUMNS}`,
    [id, data.title, data.company, data.status, data.location ?? null, data.date || null, data.notes ?? null]
  );
  return rows[0] ?? null;
}

export async function deleteJobById(id) {
  await ensureSchema();
  const { rowCount } = await getPool().query('DELETE FROM jobs WHERE id = $1', [id]);
  return rowCount > 0;
}
