# Backend Architecture

## Technology Stack
- **Runtime**: Node.js
- **Framework**: Express 4.19.2
- **Language**: TypeScript 4.9.5
- **ORM**: Prisma 5.13.0
- **API Documentation**: Swagger (swagger-jsdoc, swagger-ui-express)
- **Environment**: dotenv 16.4.5

## Project Structure
```
backend/
├── src/
│   ├── index.ts          # Entry point, Express app setup
│   └── tests/            # Test files
├── prisma/
│   └── schema.prisma     # Prisma schema definition
├── dist/                 # Compiled TypeScript output
├── tsconfig.json         # TypeScript configuration
├── package.json
└── .env                  # Environment variables (not in repo)
```

## Entry Point
- **File**: `src/index.ts`
- **Port**: 3010
- **Default Route**: GET `/` returns "Hola LTI!"

## Key Exports
- `app`: Express application instance
- `prisma`: PrismaClient instance (default export)

## Scripts
- `npm run dev`: Development server with hot reload (ts-node-dev)
- `npm run build`: Compile TypeScript to JavaScript
- `npm start`: Run compiled JavaScript from dist/
- `npm test`: Run Jest tests
- `npm run prisma:generate`: Generate Prisma Client
- `npm run start:prod`: Build and start production server

## TypeScript Configuration
- **Target**: ES5
- **Module**: CommonJS
- **Output**: `./dist`
- **Strict Mode**: Enabled
- **Source**: `src/**/*.ts`

## Database Connection
- Uses Prisma Client for database access
- Connection string from `DATABASE_URL` environment variable
- Database: PostgreSQL (see database.md)

## Error Handling
- Global error handler middleware configured (`src/middleware/errorHandler.ts`)
- Returns structured JSON error responses: `{ message: "...", errors: {...} }`
- Handles Zod validation errors, Prisma errors, Multer errors, JWT errors
- Sanitizes error messages to prevent information leakage
- Logs full error details server-side (development mode only)
- See [security.md](security.md#error-handling) for security considerations

## File Upload Middleware

### Multer Configuration
- **File**: `src/middleware/upload.ts`
- **Storage**: Memory storage (for BLOB storage in database)
- **Validation**: File type in `fileFilter`, file size via `limits.fileSize`
- **Important**: `file.size` is undefined in `fileFilter` callback - use `limits.fileSize` instead
- See [known-issues.md](known-issues.md#multer-filefilter-filesize-is-undefined) for details

### File Processing Flow
1. Multer receives file via `upload.single('fieldName')` middleware
2. `fileFilter` validates file type (PDF/DOCX)
3. Multer enforces size limit via `limits.fileSize`
4. File stored in memory as `req.file.buffer`
5. Controller encrypts file before database storage

## Security Middleware

### Authentication
- JWT-based authentication (`src/middleware/auth.ts`)
- Protected routes require `Authorization: Bearer <token>` header
- See [security.md](security.md#authentication) for details

### Rate Limiting
- Different limits for different endpoint types (`src/middleware/rateLimiter.ts`)
- Login: 5 requests per 15 minutes
- Candidate creation: 10 requests per hour
- General API: 100 requests per 15 minutes (1000 in development)
- See [security.md](security.md#rate-limiting) for details

### Input Sanitization
- Global sanitization middleware (`src/middleware/sanitize.ts`)
- Prevents XSS attacks by sanitizing request body, query, and params
- Skips sanitization for file uploads
- See [security.md](security.md#input-sanitization) for details

### File Encryption
- AES-256-GCM encryption for CV files (`src/utils/encryption.ts`)
- IV and AuthTag stored separately in database
- See [security.md](security.md#file-encryption) for details

### Audit Logging
- Tracks all user actions (`src/middleware/audit.ts`)
- Stores userId, action, resourceType, IP, userAgent
- See [security.md](security.md#audit-logging) for details

## Development Notes
- Uses `ts-node-dev` for development with auto-reload
- TypeScript compilation required before production deployment
- Prisma Client must be generated after schema changes
- See [known-issues.md](known-issues.md) for common bugs and solutions

