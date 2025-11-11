import { Request, Response, NextFunction } from 'express';
import express from 'express';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import { runMigrations } from './migrations/runMigrations';
import candidatesRoutes from './routes/candidates';
import optionsRoutes from './routes/options';
import authRoutes from './routes/auth';
import { errorHandler } from './middleware/errorHandler';
import { sanitizeInput } from './middleware/sanitize';
import { generalLimiter } from './middleware/rateLimiter';

dotenv.config();
const prisma = new PrismaClient();

export const app = express();
export default prisma;

const port = 3010;

// Security middleware (must be first)
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false, // Allow embedding if needed
}));

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
};

app.use(cors(corsOptions));

// Global rate limiting (applied to all routes)
app.use(generalLimiter);

// Global input sanitization
app.use(sanitizeInput);

// Routes
app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

// Authentication routes (public)
app.use('/api/auth', authRoutes);

// Protected routes (require authentication)
app.use('/api/candidates', candidatesRoutes);
app.use('/api', optionsRoutes);

// Error handler (must be last)
app.use(errorHandler);

// Run migrations before starting the server
async function startServer() {
  const migrationsSuccess = await runMigrations();
  
  if (!migrationsSuccess) {
    console.error('Failed to run database migrations. Server will not start.');
    process.exit(1);
  }
  
  app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });
}

startServer();
