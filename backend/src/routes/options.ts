import { Router } from 'express';
import {
  getDegreeOptions,
  getPositionOptions,
} from '../controllers/optionsController';
import { authenticateToken } from '../middleware/auth';
import { generalLimiter } from '../middleware/rateLimiter';

const router = Router();

router.get('/degrees', authenticateToken, generalLimiter, async (req, res, next) => {
  try {
    await getDegreeOptions(req, res);
  } catch (error) {
    next(error);
  }
});

router.get('/positions', authenticateToken, generalLimiter, async (req, res, next) => {
  try {
    await getPositionOptions(req, res);
  } catch (error) {
    next(error);
  }
});

export default router;

