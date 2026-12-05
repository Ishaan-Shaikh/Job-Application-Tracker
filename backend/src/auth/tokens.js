/* ============================================================
   JWT helpers: sign a token at login, verify it on each request.

   JWT_SECRET must be set in production (it is what makes a token
   impossible to forge). Locally a throwaway default is used so the
   project runs without any setup.
   ============================================================ */
import jwt from 'jsonwebtoken';

const DEV_SECRET = 'dev-only-secret-do-not-use-in-production';
const TOKEN_TTL = process.env.JWT_EXPIRES_IN || '7d';

// Called once at startup so a production deploy fails loudly instead of
// silently signing tokens with a known public secret.
export function assertAuthConfig() {
  if (process.env.NODE_ENV === 'production' && !process.env.JWT_SECRET) {
    throw new Error(
      'JWT_SECRET is not set. Add a long random string as the JWT_SECRET ' +
      'environment variable before running in production.'
    );
  }
}

function secret() {
  return process.env.JWT_SECRET || DEV_SECRET;
}

// Everything the API needs is in the payload, but requireAuth still checks
// the user exists, so deleted accounts lose access immediately.
export function signToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    secret(),
    { expiresIn: TOKEN_TTL }
  );
}

export function verifyToken(token) {
  return jwt.verify(token, secret());
}
