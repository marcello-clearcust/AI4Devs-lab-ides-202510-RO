# Security Best Practices

This document outlines security practices implemented in the ATS system.

## Table of Contents
- [File Encryption](#file-encryption)
- [Input Sanitization](#input-sanitization)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [Authentication](#authentication)
- [Audit Logging](#audit-logging)
- [Security Headers](#security-headers)
- [File Upload Security](#file-upload-security)

## File Encryption

### Implementation
- **Algorithm**: AES-256-GCM (Galois/Counter Mode)
- **Key Management**: 32-byte base64-encoded key stored in `ENCRYPTION_KEY` environment variable
- **Storage**: Encrypted files stored as BLOBs in PostgreSQL
- **Metadata**: IV (Initialization Vector) and AuthTag stored separately in database

### Code Pattern
```typescript
// backend/src/utils/encryption.ts
import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const KEY_LENGTH = 32; // 256 bits

export const encryptFile = (buffer: Buffer): EncryptedData => {
  const key = getEncryptionKey(); // From ENCRYPTION_KEY env var
  const iv = crypto.randomBytes(16); // 128 bits for GCM
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
  
  const encrypted = Buffer.concat([
    cipher.update(buffer),
    cipher.final(),
  ]);
  
  const authTag = cipher.getAuthTag();
  
  return { encrypted, iv, authTag };
};
```

### Best Practices
- Generate encryption key securely: `crypto.randomBytes(32).toString('base64')`
- Never commit encryption keys to version control
- Use environment variables for key storage
- Store IV and AuthTag separately (required for decryption)
- Use GCM mode for authenticated encryption (prevents tampering)

## Input Sanitization

### Purpose
Prevent XSS (Cross-Site Scripting) attacks by sanitizing user inputs.

### Implementation
- **Library**: Custom sanitization utility using DOMPurify-like approach
- **Scope**: Request body, query parameters, route parameters
- **Exception**: File uploads are skipped (preserved as-is)

### Code Pattern
```typescript
// backend/src/middleware/sanitize.ts
export const sanitizeInput = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Sanitize body (but preserve file uploads)
  if (req.body && typeof req.body === 'object' && !req.file && !req.files) {
    req.body = sanitizeObject(req.body);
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
```

### Best Practices
- Apply sanitization globally via middleware
- Skip sanitization for file uploads (Multer handles them separately)
- Sanitize nested objects recursively
- Remove HTML tags and script content
- Preserve safe text content

## Error Handling

### Security Considerations
Error messages must not expose sensitive information about the system.

### Implementation
- **Sanitization**: All error messages sanitized before sending to client
- **Logging**: Full error details logged server-side only
- **Stack Traces**: Never exposed in production responses
- **Database Errors**: Generic messages for database connection issues

### Code Pattern
```typescript
// backend/src/middleware/errorHandler.ts
const sanitizeErrorMessage = (message: string): string => {
  // Remove potential sensitive information
  if (message.includes('ENOENT') || message.includes('EACCES') || message.includes('stack')) {
    return 'Error del servidor';
  }
  
  if (message.includes('database') || message.includes('connection')) {
    return 'Error de conexión con la base de datos';
  }
  
  // Keep user-friendly validation errors
  if (message.includes('requerido') || message.includes('válido') || message.includes('formato')) {
    return message;
  }
  
  return 'Ocurrió un error. Por favor, intenta nuevamente.';
};
```

### Best Practices
- Never expose stack traces to clients
- Don't reveal file paths or system information
- Log full errors server-side for debugging
- Use generic messages for unexpected errors
- Preserve user-friendly validation messages

## Rate Limiting

### Purpose
Prevent API abuse and brute-force attacks.

### Implementation
- **Library**: `express-rate-limit`
- **Different Limits**: Different limits for different endpoint types
- **Development Mode**: Higher limits to accommodate React StrictMode

### Configuration
```typescript
// backend/src/middleware/rateLimiter.ts

// Login endpoint: 5 requests per 15 minutes
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: 'Demasiados intentos de inicio de sesión', errors: {} },
});

// Candidate creation: 10 requests per hour
export const candidateCreationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { message: 'Demasiadas solicitudes', errors: {} },
});

// General API: 100 requests per 15 minutes (1000 in development)
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === 'development' ? 1000 : 100,
  message: { message: 'Demasiadas solicitudes', errors: {} },
});
```

### Best Practices
- Use different limits for different endpoint types
- Increase limits in development mode (React StrictMode causes double calls)
- Return user-friendly error messages
- Log rate limit violations for monitoring
- Consider IP-based or user-based limiting

## Authentication

### Implementation
- **Method**: JWT (JSON Web Tokens)
- **Library**: `jsonwebtoken`
- **Secret**: Stored in `JWT_SECRET` environment variable
- **Expiration**: Configurable (default: 24 hours)

### Code Pattern
```typescript
// backend/src/utils/jwt.ts
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

export const generateToken = (userId: string, email: string): string => {
  return jwt.sign(
    { userId, email },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
};

export const verifyToken = (token: string): TokenPayload => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    return decoded;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};
```

### Middleware
```typescript
// backend/src/middleware/auth.ts
export const authenticateToken = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    res.status(401).json({
      message: 'Token de autenticación requerido',
      errors: { auth: 'Debe iniciar sesión para acceder a este recurso' },
    });
    return;
  }

  try {
    const decoded = verifyToken(token);
    req.user = decoded; // Attach user info to request
    next();
  } catch (error) {
    res.status(403).json({
      message: 'Token inválido o expirado',
      errors: { auth: 'El token de autenticación no es válido o ha expirado' },
    });
  }
};
```

### Best Practices
- Use strong, randomly generated secrets (128+ characters)
- Set appropriate expiration times
- Store secrets in environment variables
- Validate tokens on every protected route
- Handle token expiration gracefully
- Use HTTPS in production to protect tokens in transit

## Audit Logging

### Purpose
Track all user actions for security monitoring and compliance.

### Implementation
- **Storage**: Database table (`AuditLog`)
- **Fields**: userId, action, resourceType, resourceId, details (JSON), ipAddress, userAgent, createdAt
- **Scope**: All create, update, delete operations

### Code Pattern
```typescript
// backend/src/middleware/audit.ts
export const createAuditLog = async (
  userId: string | undefined,
  action: string,
  resourceType: string,
  resourceId: string | undefined,
  details: any,
  ipAddress?: string,
  userAgent?: string
): Promise<void> => {
  await prisma.auditLog.create({
    data: {
      userId: userId || null,
      action,
      resourceType,
      resourceId: resourceId || null,
      details: details ? JSON.parse(JSON.stringify(details)) : null,
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
    },
  });
};
```

### Best Practices
- Log all sensitive operations (create, update, delete)
- Include user context (userId, IP, user agent)
- Store resource details as JSON for flexibility
- Don't log sensitive data (passwords, encryption keys)
- Retain logs for compliance period
- Query logs for security investigations

## Security Headers

### Implementation
- **Library**: `helmet`
- **Headers**: CSP, X-Frame-Options, X-Content-Type-Options, etc.

### Configuration
```typescript
// backend/src/index.ts
import helmet from 'helmet';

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
```

### Best Practices
- Configure CSP to prevent XSS attacks
- Set X-Frame-Options to prevent clickjacking
- Enable X-Content-Type-Options to prevent MIME sniffing
- Adjust CSP directives based on application needs
- Test headers in development

## File Upload Security

### Validation
- **File Types**: Only PDF and DOCX allowed
- **File Size**: Maximum 2MB
- **Validation Points**: Frontend (UX) and backend (security)

### Code Pattern
```typescript
// backend/src/middleware/upload.ts
import multer from 'multer';
import { MAX_FILE_SIZE, validateFileType } from '../utils/fileValidation';

const fileFilter = (
  req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  // Only validate file type here - size is validated by Multer limits
  if (!validateFileType(file)) {
    cb(new Error('El archivo debe ser PDF o DOCX'));
  } else {
    cb(null, true);
  }
};

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE, // 2MB
  },
  fileFilter,
});
```

### Security Flow
1. **Frontend Validation**: Check file type and size before upload (UX)
2. **Backend Type Validation**: Validate file type in `fileFilter` callback
3. **Backend Size Validation**: Multer automatically enforces `limits.fileSize`
4. **Encryption**: Encrypt file before storing in database
5. **Storage**: Store encrypted file, IV, and AuthTag separately

### Best Practices
- Validate file type (extension and MIME type)
- Enforce file size limits (prevent DoS attacks)
- Encrypt files before storage
- Store encryption metadata (IV, AuthTag) separately
- Never trust client-side validation alone
- Scan files for malware in production (consider adding)
- Limit file upload rate per user

## Environment Variables

### Required Variables
```bash
# Authentication
JWT_SECRET=<128-character-hex-string>

# File Encryption
ENCRYPTION_KEY=<32-byte-base64-string>

# Database
DATABASE_URL=postgresql://user:password@host:port/database

# CORS
FRONTEND_URL=http://localhost:3000

# Environment
NODE_ENV=development|production
```

### Best Practices
- Generate secrets securely: `crypto.randomBytes(64).toString('hex')` for JWT_SECRET
- Use different secrets for development and production
- Never commit `.env` files to version control
- Document required variables in README
- Use `.env.example` file as template
- Rotate secrets periodically in production

## Security Checklist

When implementing new features, ensure:
- [ ] Input sanitization applied
- [ ] Error messages sanitized
- [ ] Rate limiting configured
- [ ] Authentication required (if needed)
- [ ] Audit logging implemented (for sensitive operations)
- [ ] File uploads validated and encrypted
- [ ] Security headers configured
- [ ] Environment variables secured
- [ ] No sensitive data in logs
- [ ] HTTPS in production

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [JWT Best Practices](https://datatracker.ietf.org/doc/html/rfc8725)

