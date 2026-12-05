import { Router } from 'express';
import {
  register, login, me, getUsers, changeUserRole, removeUser,
} from '../controllers/authController.js';
import { validateRegister, validateLogin, validateRole } from '../middleware/validateAuth.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

const router = Router();

// public
router.post('/register', validateRegister, register);
router.post('/login', validateLogin, login);

// any logged-in user
router.get('/me', requireAuth, me);

// admin only
router.get('/users', requireAuth, requireAdmin, getUsers);
router.patch('/users/:id/role', requireAuth, requireAdmin, validateRole, changeUserRole);
router.delete('/users/:id', requireAuth, requireAdmin, removeUser);

export default router;
