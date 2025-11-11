import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { MulterError } from 'multer';

export interface ErrorResponse {
  message: string;
  errors?: Record<string, string>;
}

/**
 * Sanitizes error messages to prevent exposing sensitive information
 */
const sanitizeErrorMessage = (message: string): string => {
  // Remove potential sensitive information
  let sanitized = message;
  
  // Don't expose database errors, file paths, stack traces, etc.
  if (message.includes('ENOENT') || message.includes('EACCES') || message.includes('stack')) {
    return 'Error del servidor';
  }
  
  // Generic error messages for common issues
  if (message.includes('database') || message.includes('connection')) {
    return 'Error de conexión con la base de datos';
  }
  
  // Keep user-friendly validation errors
  if (message.includes('requerido') || message.includes('válido') || message.includes('formato') || message.includes('archivo')) {
    return message;
  }
  
  // Default: return generic message
  return 'Ocurrió un error. Por favor, intenta nuevamente.';
};

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log full error details on server (for debugging)
  const error = err as Error & { code?: string; status?: number; errors?: Record<string, string> };
  console.error('Error:', {
    message: error.message,
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    code: error.code,
    name: error.name,
    path: req.path,
    method: req.method,
  });

  // Multer file upload errors
  if (err instanceof MulterError) {
    console.error('Multer error details:', {
      code: err.code,
      field: err.field,
      message: err.message,
    });
    
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({
        message: 'Error de validación',
        errors: {
          cvFile: 'El archivo no debe exceder 2MB',
        },
      } as ErrorResponse);
      return;
    }
    
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      res.status(400).json({
        message: 'Error de validación',
        errors: {
          cvFile: 'Campo de archivo inesperado',
        },
      } as ErrorResponse);
      return;
    }
    
    // Generic Multer error - preserve the message if it's user-friendly
    res.status(400).json({
      message: 'Error al procesar el archivo',
      errors: {
        cvFile: err.message || 'Error desconocido al procesar el archivo',
      },
    } as ErrorResponse);
    return;
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    const errors: Record<string, string> = {};
    err.errors.forEach((error: { path: (string | number)[]; message: string }) => {
      const path = error.path.join('.');
      errors[path] = error.message;
    });

    res.status(400).json({
      message: 'Error de validación',
      errors,
    } as ErrorResponse);
    return;
  }

  // Prisma unique constraint errors
  if (error.code === 'P2002') {
    const meta = (error as any).meta;
    const field = meta?.target?.[0] || 'campo';
    res.status(400).json({
      message: 'Error de validación',
      errors: {
        [field]: `El ${field} ya existe`,
      },
    } as ErrorResponse);
    return;
  }

  // Prisma record not found errors
  if (error.code === 'P2025') {
    res.status(404).json({
      message: 'Recurso no encontrado',
    } as ErrorResponse);
    return;
  }

  // JWT errors
  if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
    res.status(403).json({
      message: 'Token inválido o expirado',
      errors: {
        auth: 'El token de autenticación no es válido o ha expirado',
      },
    } as ErrorResponse);
    return;
  }

  // Default error - sanitize message
  const statusCode = error.status || 500;
  const sanitizedMessage = sanitizeErrorMessage(error.message || 'Error del servidor');
  
  res.status(statusCode).json({
    message: sanitizedMessage,
    errors: error.errors,
  } as ErrorResponse);
};

