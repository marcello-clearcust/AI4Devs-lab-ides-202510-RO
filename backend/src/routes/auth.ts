import { Router } from 'express';
import { login, register } from '../controllers/authController';
import { loginLimiter } from '../middleware/rateLimiter';
import { sanitizeInput } from '../middleware/sanitize';

const router = Router();

// Login route with rate limiting and sanitization
router.post(
  '/login',
  loginLimiter,
  sanitizeInput,
  async (req, res, next) => {
    try {
      await login(req, res);
    } catch (error) {
      next(error);
    }
  }
);

// Register route with rate limiting and sanitization
router.post(
  '/register',
  loginLimiter, // Use same limiter as login
  sanitizeInput,
  async (req, res, next) => {
    try {
      await register(req, res);
    } catch (error) {
      next(error);
    }
  }
);

export default router;

