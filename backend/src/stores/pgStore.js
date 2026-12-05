/* ============================================================
   Postgres backend: used when DATABASE_URL is set (e.g. on Render).

   Two tables: users and jobs (a job belongs to the user who owns it).
   The schema is created automatically on first use, and the sample
   jobs are inserted only when the jobs table is brand new.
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
const JOB_COLUMNS =
  "id, title, company, status, location, to_char(date, 'YYYY-MM-DD') AS date, " +
  'notes, user_id AS "userId"';

// password_hash is deliberately not here: it must never leave the server.
const USER_COLUMNS = 'id, name, email, role, created_at AS "createdAt"';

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

  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            text PRIMARY KEY,
      name          varchar(100) NOT NULL DEFAULT '',
      email         varchar(255) NOT NULL UNIQUE,
      password_hash text NOT NULL,
      role          varchar(10)  NOT NULL DEFAULT 'user'
                    CHECK (role IN ('admin', 'user')),
      created_at    timestamptz  NOT NULL DEFAULT now()
    )
  `);

  // Detect a brand-new database before creating the table, so the seed
  // data is only inserted once and not re-added after you delete all jobs.
  const { rows } = await db.query("SELECT to_regclass('public.jobs') AS table_name");
  const jobsIsNew = rows[0].table_name === null;

  await db.query(`
    CREATE TABLE IF NOT EXISTS jobs (
      id         text PRIMARY KEY,
      user_id    text REFERENCES users(id) ON DELETE CASCADE,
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

  // Databases created before authentication existed have no owner column.
  await db.query(
    'ALTER TABLE jobs ADD COLUMN IF NOT EXISTS user_id text REFERENCES users(id) ON DELETE CASCADE'
  );

  if (jobsIsNew) {
    for (const job of SEED_JOBS) {
      await db.query(
        `INSERT INTO jobs (id, title, company, status, location, date, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (id) DO NOTHING`,
        [job.id, job.title, job.company, job.status, job.location, job.date, job.notes]
      );
    }
    console.log('[pg] created users/jobs tables and inserted sample jobs');
  }
}

/* ---------------- jobs ---------------- */

// userId = null means "every job" (admin view).
export async function listJobs(userId = null) {
  await ensureSchema();

  const db = getPool();
  if (userId) {
    const { rows } = await db.query(
      `SELECT ${JOB_COLUMNS} FROM jobs WHERE user_id = $1 ORDER BY created_at, id`,
      [userId]
    );
    return rows;
  }
  const { rows } = await db.query(`SELECT ${JOB_COLUMNS} FROM jobs ORDER BY created_at, id`);
  return rows;
}

export async function getJobById(id) {
  await ensureSchema();
  const { rows } = await getPool().query(
    `SELECT ${JOB_COLUMNS} FROM jobs WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

export async function insertJob(job) {
  await ensureSchema();
  const { rows } = await getPool().query(
    `INSERT INTO jobs (id, user_id, title, company, status, location, date, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING ${JOB_COLUMNS}`,
    [
      job.id, job.userId ?? null, job.title, job.company, job.status,
      job.location ?? null, job.date || null, job.notes ?? null,
    ]
  );
  return rows[0];
}

// The owner is never changed by an update.
export async function replaceJob(id, data) {
  await ensureSchema();
  const { rows } = await getPool().query(
    `UPDATE jobs
        SET title = $2, company = $3, status = $4,
            location = $5, date = $6, notes = $7
      WHERE id = $1
      RETURNING ${JOB_COLUMNS}`,
    [id, data.title, data.company, data.status, data.location ?? null, data.date || null, data.notes ?? null]
  );
  return rows[0] ?? null;
}

export async function deleteJobById(id) {
  await ensureSchema();
  const { rowCount } = await getPool().query('DELETE FROM jobs WHERE id = $1', [id]);
  return rowCount > 0;
}

/* ---------------- users ---------------- */

export async function countUsers() {
  await ensureSchema();
  const { rows } = await getPool().query('SELECT count(*)::int AS count FROM users');
  return rows[0].count;
}

export async function listUsers() {
  await ensureSchema();
  const { rows } = await getPool().query(
    `SELECT ${USER_COLUMNS} FROM users ORDER BY created_at, id`
  );
  return rows;
}

export async function getUserById(id) {
  await ensureSchema();
  const { rows } = await getPool().query(
    `SELECT ${USER_COLUMNS} FROM users WHERE id = $1`,
    [id]
  );
  return rows[0] ?? null;
}

// Includes the hash, so only the login flow should call this.
export async function getUserByEmail(email) {
  await ensureSchema();
  const { rows } = await getPool().query(
    `SELECT ${USER_COLUMNS}, password_hash AS "passwordHash"
       FROM users WHERE email = $1`,
    [email]
  );
  return rows[0] ?? null;
}

export async function insertUser(user) {
  await ensureSchema();
  const { rows } = await getPool().query(
    `INSERT INTO users (id, name, email, password_hash, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${USER_COLUMNS}`,
    [user.id, user.name ?? '', user.email, user.passwordHash, user.role]
  );
  return rows[0];
}

export async function updateUserRole(id, role) {
  await ensureSchema();
  const { rows } = await getPool().query(
    `UPDATE users SET role = $2 WHERE id = $1 RETURNING ${USER_COLUMNS}`,
    [id, role]
  );
  return rows[0] ?? null;
}

// Jobs owned by the user are removed too (ON DELETE CASCADE).
export async function deleteUserById(id) {
  await ensureSchema();
  const { rowCount } = await getPool().query('DELETE FROM users WHERE id = $1', [id]);
  return rowCount > 0;
}

// Gives the sample jobs (which have no owner) to the first admin, so the
// dashboard is not empty on a fresh install.
export async function claimOrphanJobs(userId) {
  await ensureSchema();
  const { rowCount } = await getPool().query(
    'UPDATE jobs SET user_id = $1 WHERE user_id IS NULL',
    [userId]
  );
  return rowCount;
}
