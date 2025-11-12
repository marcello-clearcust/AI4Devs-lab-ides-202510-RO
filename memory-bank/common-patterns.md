# Common Patterns & Conventions

## Code Style

### TypeScript
- **Strict Mode**: Enabled in both frontend and backend
- **Naming**: camelCase for variables/functions, PascalCase for components/classes
- **Types**: Explicit types preferred over `any`
- **Imports**: Use ES6 import/export syntax

### File Naming
- Components: PascalCase (e.g., `App.tsx`, `UserProfile.tsx`)
- Utilities: camelCase (e.g., `utils.ts`, `helpers.ts`)
- Tests: `.test.ts` or `.test.tsx` suffix
- Config files: lowercase (e.g., `tsconfig.json`, `.env`)

## Import Conventions

### Backend (Express)
```typescript
import express from 'express';
import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
```

### Frontend (React)
```typescript
import React from 'react';
import './App.css';
```

## Error Handling Patterns

### Backend
- **Structured Error Responses**: Always return JSON with `{ message: "...", errors: {...} }` format
- **Error Sanitization**: Sanitize error messages to prevent information leakage
- **Multer Errors**: Handle `MulterError` explicitly (LIMIT_FILE_SIZE, etc.)
- **Logging**: Log full error details server-side, send sanitized messages to client

```typescript
// Global error handler
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  const error = err as Error & { code?: string; status?: number };
  
  // Handle specific error types
  if (err instanceof MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({
        message: 'Error de validación',
        errors: { cvFile: 'El archivo no debe exceder 2MB' },
      });
      return;
    }
  }
  
  // Sanitize and return generic error
  const sanitizedMessage = sanitizeErrorMessage(error.message);
  res.status(error.status || 500).json({
    message: sanitizedMessage,
    errors: {},
  });
});
```

### Frontend
- Use try-catch for async operations
- Handle errors in component state
- Display user-friendly error messages
- Convert API error format to user-friendly messages

```typescript
// Convert structured API errors to user-friendly messages
const convertErrorToUserMessage = (error: ApiError): string => {
  if (error.errors && Object.keys(error.errors).length > 0) {
    return Object.values(error.errors).join(', ');
  }
  return error.message || 'Ocurrió un error desconocido';
};
```

See [security.md](security.md#error-handling) for security considerations.

## Database Patterns

### Prisma Usage
```typescript
import prisma from './index'; // or from '@prisma/client'

// Query example
const users = await prisma.user.findMany();
```

### Environment Variables
- Use `dotenv` for configuration
- Never commit `.env` files
- Document required variables in README

## API Patterns

### Express Routes
```typescript
app.get('/path', (req, res) => {
  res.json({ data: 'response' });
});
```

### Response Format
- **Success with data**: Always wrap arrays/objects in `{ data: [...] }` or `{ data: {...} }` format
- **Success with message**: `{ message: "...", data: {...} }`
- **Error responses**: `{ message: "...", errors: { field: "error message" } }`
- **Status codes**: 200 (success), 400 (bad request), 401 (unauthorized), 403 (forbidden), 500 (server error)

**Example**:
```typescript
// ✅ Correct - wrapped in data object
res.json({ data: degrees });

// ❌ Incorrect - plain array
res.json(degrees);
```

### File Upload Patterns

#### Multer Configuration
- Use `memoryStorage()` for BLOB storage in database
- Validate file **type** in `fileFilter` callback
- Validate file **size** via `limits.fileSize` (NOT in fileFilter)
- See [known-issues.md](known-issues.md#multer-filefilter-filesize-is-undefined) for important caveats

```typescript
// backend/src/middleware/upload.ts
const fileFilter = (req, file, cb) => {
  // Only validate TYPE here - size is validated by limits.fileSize
  if (!validateFileType(file)) {
    cb(new Error('Invalid file type'));
  } else {
    cb(null, true);
  }
};

export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE }, // Size validation here
  fileFilter, // Type validation here
});
```

### React StrictMode Considerations

React 18's StrictMode double-invokes effects in development, causing:
- Duplicate API calls
- Potential 429 rate limit errors

**Solutions**:
1. Implement caching for API responses (5-minute cache recommended)
2. Increase rate limits in development mode (1000 vs 100 requests)
3. Use `useMemo` or `useRef` to prevent duplicate calls when needed

See [known-issues.md](known-issues.md#react-strictmode-causing-429-errors) for details.

## Testing Patterns

### Backend Tests
- Use Jest and Supertest
- Test files in `src/tests/`
- Mock database calls when needed

### Frontend Tests
- Use React Testing Library
- Test user interactions, not implementation
- Test files co-located with components

## Git Conventions
- Meaningful commit messages
- Feature branches for new features
- Don't commit `node_modules/`, `dist/`, `build/`, `.env`

## Documentation
- Code comments for complex logic
- README for setup instructions
- API documentation via Swagger
- Memory bank files for context
- See [security.md](security.md) for security best practices
- See [known-issues.md](known-issues.md) for common bugs and solutions

## Common Commands Reference
- `cmd /c npm <command>`: Run npm on Windows PowerShell
- `docker-compose up -d`: Start Docker services
- `npx prisma migrate dev`: Create database migration
- `npm run build`: Build for production
- `npm run dev`: Start development server

