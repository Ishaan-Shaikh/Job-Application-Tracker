/* ============================================================
   Authentication / authorization middleware.

   requireAuth  : rejects the request unless it carries a valid token
                  for an account that still exists.
   requireAdmin : rejects the request unless that account is an admin.
   ============================================================ */
import { verifyToken } from '../auth/tokens.js';
import { getUserById } from '../store.js';
import { HttpError } from './errorHandler.js';

export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new HttpError(401, 'Authentication required'));
  }

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    return next(new HttpError(401, 'Invalid or expired token'));
  }

  // Look the account up instead of trusting the token's role, so changes
  // (deleted user, demoted admin) take effect without waiting for expiry.
  const user = await getUserById(payload.sub);
  if (!user) {
    return next(new HttpError(401, 'Account no longer exists'));
  }

  req.user = user;
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    return next(new HttpError(403, 'Admin access required'));
  }
  next();
}
