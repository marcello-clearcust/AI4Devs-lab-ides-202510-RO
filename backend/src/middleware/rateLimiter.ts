import rateLimit from 'express-rate-limit';

/**
 * Rate limiter for login endpoint
 * 5 requests per 15 minutes
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: {
    message: 'Demasiados intentos de inicio de sesión',
    errors: {
      rateLimit: 'Por favor, intenta nuevamente en 15 minutos',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * Rate limiter for candidate creation
 * 10 requests per hour
 */
export const candidateCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 requests per hour
  message: {
    message: 'Demasiadas solicitudes',
    errors: {
      rateLimit: 'Has excedido el límite de creación de candidatos. Por favor, intenta nuevamente más tarde',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * General API rate limiter
 * Higher limit in development to account for React StrictMode double-invocation
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'development' ? 1000 : 100, // Much higher limit in development
  message: {
    message: 'Demasiadas solicitudes',
    errors: {
      rateLimit: 'Por favor, intenta nuevamente más tarde',
    },
  },
  standardHeaders: true,
  legacyHeaders: false,
});

