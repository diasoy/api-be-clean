import { Router } from 'express';
import { login } from '../controllers/auth.controller.js';

const router = Router();

/**
 * POST /api/auth/login
 * Body: { username: string, password: string }
 * Response: { success: boolean, message: string, data: { token: string, user: object } }
 */
router.post('/login', login);

export default router;
