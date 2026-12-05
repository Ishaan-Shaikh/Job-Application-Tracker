import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.js';
import jobsRouter from './routes/jobs.js';
import { requireAuth } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { usingPostgres } from './store.js';
import { assertAuthConfig } from './auth/tokens.js';

// Fail at startup, not on the first login, if JWT_SECRET is missing.
assertAuthConfig();

const app = express();

// ---------- Middleware (runs on every request, in this order) ----------
app.use(cors());           // allows the React frontend (another origin) to call this API
app.use(express.json());   // reads JSON request bodies into req.body

// simple logger: prints e.g. "POST /api/jobs"
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

// ---------- Routes ----------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', storage: usingPostgres ? 'postgres' : 'json' });
});

app.use('/api/auth', authRouter);              // register/login are public
app.use('/api/jobs', requireAuth, jobsRouter); // every job route needs a login

// ---------- Error handling (must be LAST) ----------
app.use(notFound);       // no route matched -> 404
app.use(errorHandler);   // any error thrown above -> JSON error response

export default app;
