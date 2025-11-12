import { Request, Response, NextFunction } from 'express';
import { sanitizeObject } from '../utils/sanitize';

/**
 * Checks if a string is valid JSON
 */
const isJsonString = (str: string): boolean => {
  try {
    JSON.parse(str);
    return true;
  } catch {
    return false;
  }
};

/**
 * Sanitizes request body, handling JSON strings specially
 * JSON strings are parsed, sanitized as objects, then re-stringified
 */
const sanitizeRequestBody = (body: any): any => {
  if (!body || typeof body !== 'object') {
    return body;
  }

  const sanitized: any = { ...body };

  // Handle JSON string fields (like education and workExperience from multipart/form-data)
  const jsonFields = ['education', 'workExperience'];
  for (const field of jsonFields) {
    if (sanitized[field] && typeof sanitized[field] === 'string' && isJsonString(sanitized[field])) {
      try {
        // Parse JSON string, sanitize the parsed object, then re-stringify
        const parsed = JSON.parse(sanitized[field]);
        const sanitizedParsed = sanitizeObject(parsed);
        sanitized[field] = JSON.stringify(sanitizedParsed);
      } catch (error) {
        // If parsing fails, sanitize as regular string (will break JSON but prevents XSS)
        sanitized[field] = sanitizeObject(sanitized[field]);
      }
    }
  }

  // Sanitize other fields normally
  for (const key in sanitized) {
    if (!jsonFields.includes(key)) {
      sanitized[key] = sanitizeObject(sanitized[key]);
    }
  }

  return sanitized;
};

/**
 * Middleware to sanitize request body, query parameters, and route parameters
 * to prevent XSS attacks
 */
export const sanitizeInput = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Sanitize body (but preserve file uploads)
  if (req.body && typeof req.body === 'object' && !req.file && !req.files) {
    req.body = sanitizeRequestBody(req.body);
  }
  
  // Sanitize query parameters
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeObject(req.query) as any;
  }
  
  // Sanitize route parameters
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeObject(req.params) as any;
  }
  
  next();
};

