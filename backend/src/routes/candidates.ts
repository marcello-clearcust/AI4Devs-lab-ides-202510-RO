import { Router } from 'express';
import { createCandidate } from '../controllers/candidateController';
import { upload } from '../middleware/upload';
import { validateCandidateRequest } from '../middleware/validation';
import { authenticateToken } from '../middleware/auth';
import { candidateCreationLimiter } from '../middleware/rateLimiter';
import { sanitizeInput } from '../middleware/sanitize';
import { createAuditLogger } from '../middleware/audit';

const router = Router();

router.post(
  '/',
  authenticateToken,
  candidateCreationLimiter,
  upload.single('cvFile'), // Multer must run before sanitizeInput to parse the file
  sanitizeInput, // Now sanitize after file is parsed
  validateCandidateRequest,
  createAuditLogger(
    'CREATE_CANDIDATE',
    'Candidate',
    (req) => undefined, // Will be set after creation
    (req) => ({ candidateEmail: req.body.email })
  ),
  async (req, res, next) => {
    try {
      await createCandidate(req, res);
    } catch (error) {
      next(error);
    }
  }
);

export default router;

