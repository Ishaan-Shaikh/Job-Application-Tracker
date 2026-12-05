/* ============================================================
   Request validation for the auth endpoints.
   Same style as validateJob.js: collect every problem, then fail
   once with a 400 listing all of them.
   ============================================================ */
import { HttpError } from './errorHandler.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ['admin', 'user'];
const MAX_EMAIL = 255;

function readString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

export function validateRegister(req, res, next) {
  const body = req.body ?? {};
  const errors = [];

  const email = readString(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  const name = readString(body.name);

  if (!EMAIL_RE.test(email)) {
    errors.push({ field: 'email', message: 'a valid email address is required' });
  } else if (email.length > MAX_EMAIL) {
    errors.push({ field: 'email', message: `email must be at most ${MAX_EMAIL} characters` });
  }

  if (password.length < 8) {
    errors.push({ field: 'password', message: 'password must be at least 8 characters' });
  } else if (password.length > 72) {
    // bcrypt only uses the first 72 bytes, so anything longer is pointless
    errors.push({ field: 'password', message: 'password must be at most 72 characters' });
  }

  if (name.length > 100) {
    errors.push({ field: 'name', message: 'name must be at most 100 characters' });
  }

  if (errors.length > 0) {
    return next(new HttpError(400, 'Validation failed', errors));
  }

  req.body = { email, password, name };
  next();
}

export function validateLogin(req, res, next) {
  const body = req.body ?? {};
  const email = readString(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return next(new HttpError(400, 'Email and password are required'));
  }

  req.body = { email, password };
  next();
}

export function validateRole(req, res, next) {
  const role = req.body?.role;

  if (!ROLES.includes(role)) {
    return next(new HttpError(400, `role must be one of: ${ROLES.join(', ')}`));
  }

  req.body = { role };
  next();
}
