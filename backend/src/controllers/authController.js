/* ============================================================
   Authentication endpoints.

   Public : POST /register, POST /login
   Private: GET  /me
   Admin  : GET  /users, PATCH /users/:id/role, DELETE /users/:id
   ============================================================ */
import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { signToken } from '../auth/tokens.js';
import {
  countUsers, insertUser, getUserByEmail, claimOrphanJobs,
  listUsers, getUserById, updateUserRole, deleteUserById,
} from '../store.js';
import { HttpError } from '../middleware/errorHandler.js';

const SALT_ROUNDS = 10;

// Never send passwordHash to the client.
function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

// POST /api/auth/register
// The very first account becomes the admin; everyone after is a user.
export async function register(req, res) {
  const { name, email, password } = req.body;

  if (await getUserByEmail(email)) {
    throw new HttpError(409, 'An account with this email already exists');
  }

  const isFirstUser = (await countUsers()) === 0;
  const role = isFirstUser ? 'admin' : 'user';

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await insertUser({
    id: randomUUID(),
    name,
    email,
    passwordHash,
    role,
  });

  // The sample jobs have no owner; give them to the first admin.
  if (isFirstUser) await claimOrphanJobs(user.id);

  res.status(201).json({ token: signToken(user), user: publicUser(user) });
}

// POST /api/auth/login
export async function login(req, res) {
  const { email, password } = req.body;

  const user = await getUserByEmail(email);
  const matches = user ? await bcrypt.compare(password, user.passwordHash) : false;

  // Same message for "no such account" and "wrong password", so the API
  // does not reveal which emails are registered.
  if (!matches) {
    throw new HttpError(401, 'Invalid email or password');
  }

  res.json({ token: signToken(user), user: publicUser(user) });
}

// GET /api/auth/me
export async function me(req, res) {
  res.json({ user: publicUser(req.user) });
}

// GET /api/auth/users  (admin)
export async function getUsers(req, res) {
  res.json(await listUsers());
}

// PATCH /api/auth/users/:id/role  (admin)
export async function changeUserRole(req, res) {
  const { id } = req.params;
  const { role } = req.body;

  if (id === req.user.id) {
    throw new HttpError(400, 'You cannot change your own role');
  }
  if (!(await getUserById(id))) {
    throw new HttpError(404, `User with id '${id}' not found`);
  }

  res.json(await updateUserRole(id, role));
}

// DELETE /api/auth/users/:id  (admin)
export async function removeUser(req, res) {
  const { id } = req.params;

  if (id === req.user.id) {
    throw new HttpError(400, 'You cannot delete your own account');
  }
  if (!(await getUserById(id))) {
    throw new HttpError(404, `User with id '${id}' not found`);
  }

  await deleteUserById(id);   // their jobs are deleted with them
  res.status(204).end();
}
