# Task 3: Security and Privacy Implementation Plan

## Overview
Implement comprehensive security and privacy measures for candidate data, including authentication, authorization, audit logging, file encryption, and enhanced security features.

## Requirements Summary
- Authentication: Yes, require authentication for recruiters
- Access Control: Only authenticated recruiters can access candidate endpoints
- Privacy Compliance: Basic security only (no GDPR requirements)
- Audit Logging: Yes, full audit trail required
- File Encryption: Yes, encrypt CV files before storing

## Dependencies to Install

### Core Security Dependencies
- `jsonwebtoken` - JWT token generation and verification
- `@types/jsonwebtoken` - TypeScript types for jsonwebtoken
- `helmet` - Security headers middleware
- `express-rate-limit` - Rate limiting middleware
- `express-validator` - Additional input validation and sanitization
- `crypto` - Node.js built-in crypto module (for file encryption)
- `dotenv` - Already installed, for environment variables

## Database Schema Updates

### Prisma Schema Changes
Add new models to `backend/prisma/schema.prisma`:

1. **AuditLog Model**
   - id (UUID, primary key)
   - userId (String, foreign key to User, optional)
   - action (String, required) - e.g., "CREATE_CANDIDATE", "VIEW_CANDIDATE", "UPDATE_CANDIDATE"
   - resourceType (String, required) - e.g., "Candidate", "Education", "WorkExperience"
   - resourceId (String, optional) - ID of the affected resource
   - details (JSON, optional) - Additional audit information
   - ipAddress (String, optional) - Client IP address
   - userAgent (String, optional) - Client user agent
   - createdAt (DateTime, default now)
   - user (User, many-to-one relation, optional)

2. **User Model Updates**
   - Add `role` field (String, default "RECRUITER") - For future role-based access
   - Add `isActive` field (Boolean, default true) - For account management
   - Add `lastLogin` field (DateTime, optional) - Track last login time
   - Add `auditLogs` relation (AuditLog[], one-to-many)

3. **Candidate Model Updates**
   - Add `createdBy` field (String, foreign key to User) - Track who created the candidate
   - Add `createdByUser` relation (User, many-to-one)
   - Keep existing fields unchanged

## File Structure to Create

```
backend/src/
├── middleware/
│   ├── auth.ts                 # JWT authentication middleware
│   ├── rateLimiter.ts          # Rate limiting configuration
│   ├── sanitize.ts              # Input sanitization middleware
│   └── audit.ts                 # Audit logging middleware
├── routes/
│   └── auth.ts                 # Authentication routes (login, register)
├── controllers/
│   └── authController.ts       # Authentication controller
├── utils/
│   ├── jwt.ts                  # JWT token utilities
│   ├── encryption.ts           # File encryption/decryption utilities
│   └── sanitize.ts              # Input sanitization utilities
├── schemas/
│   └── authSchema.ts           # Zod schemas for authentication
└── types/
    └── auth.ts                 # TypeScript types for authentication
```

## Implementation Steps

### 1. Install Dependencies
- Install jsonwebtoken, @types/jsonwebtoken, helmet, express-rate-limit, express-validator
- Update package.json

### 2. Update Prisma Schema
- Add AuditLog model with all required fields
- Update User model with role, isActive, lastLogin fields
- Update Candidate model with createdBy field
- Create migration for schema changes

### 3. Create JWT Utilities
- Create `utils/jwt.ts` with:
  - `generateToken(userId: string, email: string): string` - Generate JWT token
  - `verifyToken(token: string): { userId: string, email: string }` - Verify and decode JWT token
  - Use JWT_SECRET from environment variables
  - Set token expiration (e.g., 24 hours)

### 4. Create Authentication Controller
- Create `controllers/authController.ts` with:
  - `login(email: string, password: string)` - Authenticate user and return JWT token
  - `register(userData)` - Register new recruiter (optional, for admin use)
  - Validate credentials using existing password utilities
  - Update lastLogin timestamp
  - Return JWT token on successful login

### 5. Create Authentication Routes
- Create `routes/auth.ts` with:
  - POST `/api/auth/login` - Login endpoint
  - POST `/api/auth/register` - Register endpoint (optional)
  - Apply validation middleware
  - Return JWT token in response

### 6. Create Authentication Middleware
- Create `middleware/auth.ts` with:
  - `authenticateToken` middleware function
  - Extract JWT token from Authorization header (Bearer token)
  - Verify token validity
  - Attach user info to request object (req.user)
  - Return 401 if token is missing or invalid

### 7. Create Rate Limiting Middleware
- Create `middleware/rateLimiter.ts` with:
  - Different rate limits for different endpoints:
    - Login endpoint: 5 requests per 15 minutes
    - Candidate creation: 10 requests per hour
    - General API: 100 requests per 15 minutes
  - Use express-rate-limit
  - Return appropriate error messages

### 8. Create Input Sanitization Utilities
- Create `utils/sanitize.ts` with:
  - `sanitizeString(input: string): string` - Remove HTML tags and escape special characters
  - `sanitizeObject(obj: any): any` - Recursively sanitize object properties
  - Use DOMPurify or similar approach (or manual regex-based sanitization)

### 9. Create Sanitization Middleware
- Create `middleware/sanitize.ts` with:
  - Middleware to sanitize request body, query params, and params
  - Apply sanitization before validation
  - Preserve file uploads (don't sanitize binary data)

### 10. Create Audit Logging Middleware
- Create `middleware/audit.ts` with:
  - `auditLog(action: string, resourceType: string, resourceId?: string, details?: any)` middleware
  - Extract user info from request (req.user)
  - Extract IP address and user agent
  - Log to AuditLog table
  - Non-blocking (don't fail request if audit fails)

### 11. Create File Encryption Utilities
- Create `utils/encryption.ts` with:
  - `encryptFile(buffer: Buffer): { encrypted: Buffer, iv: Buffer }` - Encrypt file using AES-256-GCM
  - `decryptFile(encrypted: Buffer, iv: Buffer): Buffer` - Decrypt file
  - Use crypto.createCipheriv and crypto.createDecipheriv
  - Store encryption key in environment variable (ENCRYPTION_KEY)
  - Generate random IV for each file

### 12. Update Candidate Model Schema
- Add `cvFileIv` field (Bytes) - Store IV for encrypted CV file
- Update migration to include new field

### 13. Update Candidate Controller
- Modify `createCandidate` to:
  - Extract user from req.user (set by auth middleware)
  - Encrypt CV file before storing (if file exists)
  - Store IV along with encrypted file
  - Set createdBy field to current user ID
  - Create audit log entry for candidate creation

### 14. Update Candidate Routes
- Add authentication middleware to POST `/api/candidates`
- Add rate limiting middleware
- Add sanitization middleware
- Add audit logging middleware

### 15. Update Options Routes
- Add authentication middleware to GET `/api/degrees` and GET `/api/positions`
- Add rate limiting middleware
- Add audit logging for option access (optional, lower priority)

### 16. Add Security Headers Middleware
- Install and configure Helmet.js
- Add to Express app setup:
  - Content Security Policy
  - X-Frame-Options
  - X-Content-Type-Options
  - Strict-Transport-Security (HSTS)
  - X-XSS-Protection

### 17. Update Error Handler
- Enhance error handler to:
  - Sanitize error messages (don't expose sensitive info)
  - Log errors securely (without sensitive data)
  - Return generic error messages to clients
  - Keep detailed errors in server logs only

### 18. Update Express App Setup
- Add Helmet middleware
- Add rate limiting middleware
- Add sanitization middleware (global)
- Register auth routes
- Update route order (auth routes before protected routes)

### 19. Create Frontend Authentication
- Create `frontend/src/utils/auth.ts` with:
  - `login(email: string, password: string): Promise<string>` - Login and store token
  - `logout()` - Remove token from storage
  - `getToken(): string | null` - Get stored token
  - `isAuthenticated(): boolean` - Check if user is authenticated
  - Store token in localStorage or sessionStorage

### 20. Update Frontend API Client
- Modify `frontend/src/utils/api.ts` to:
  - Add Authorization header with Bearer token to all requests
  - Handle 401 errors (unauthorized) - redirect to login
  - Retry logic for token refresh (if implemented)

### 21. Create Frontend Login Component
- Create `frontend/src/components/Auth/Login.tsx`:
  - Login form with email and password fields
  - Form validation
  - Error handling
  - Redirect to dashboard on success
  - Store token in localStorage

### 22. Create Protected Route Component
- Create `frontend/src/components/Auth/ProtectedRoute.tsx`:
  - Check if user is authenticated
  - Redirect to login if not authenticated
  - Render children if authenticated

### 23. Update Frontend Routes
- Wrap Dashboard and AddCandidateForm routes with ProtectedRoute
- Add login route
- Add redirect logic for unauthenticated users

### 24. Environment Variables
- Add to backend `.env`:
  - `JWT_SECRET` - Secret key for JWT tokens (generate strong random string)
  - `ENCRYPTION_KEY` - 32-byte key for file encryption (base64 encoded)
  - `NODE_ENV` - Environment (development/production)

### 25. Update Documentation
- Update `memory-bank/backend.md` with security implementation details
- Document authentication flow
- Document encryption process
- Document audit logging

## Key Files to Modify

### Backend Files
- `backend/prisma/schema.prisma` - Add AuditLog model, update User and Candidate models
- `backend/src/index.ts` - Add security middleware, auth routes
- `backend/src/routes/candidates.ts` - Add auth middleware
- `backend/src/routes/options.ts` - Add auth middleware
- `backend/src/controllers/candidateController.ts` - Add encryption, audit logging, createdBy
- Create new files as outlined above

### Frontend Files
- `frontend/src/App.tsx` - Add login route, protected routes
- `frontend/src/utils/api.ts` - Add authentication headers
- Create new authentication components and utilities

## Technical Considerations

- JWT Token Storage: Use httpOnly cookies (more secure) or localStorage (simpler)
- Token Expiration: Set to 24 hours, implement refresh token if needed
- File Encryption: Use AES-256-GCM for authenticated encryption
- Encryption Key: Generate strong random key, store in environment variable
- IV Storage: Store IV alongside encrypted file in database
- Audit Logging: Async/non-blocking to avoid performance impact
- Rate Limiting: Different limits for different endpoints
- Input Sanitization: Apply before validation to prevent XSS
- Error Messages: Generic messages to clients, detailed logs on server
- Password Security: Already using bcrypt with 10 salt rounds

## Security Features Implemented

### Minimum Viable Security (MVP)
1. ✅ Authentication - JWT-based authentication for recruiters
2. ✅ Authorization - Only authenticated users can access candidate endpoints
3. ✅ Input Sanitization - XSS prevention through input sanitization
4. ✅ Security Headers - Helmet.js for HTTP security headers
5. ✅ Rate Limiting - Prevent API abuse

### Enhanced Security
6. ✅ Audit Logging - Full audit trail of all candidate data access/modifications
7. ✅ File Encryption - CV files encrypted before storage
8. ✅ Error Message Sanitization - Don't expose sensitive information
9. ✅ Request Validation - Enhanced validation and sanitization
10. ✅ User Tracking - Track who created each candidate

## API Endpoint Changes

### New Endpoints
- POST `/api/auth/login` - Authenticate recruiter
- POST `/api/auth/register` - Register new recruiter (optional)

### Modified Endpoints
- POST `/api/candidates` - Now requires authentication
- GET `/api/degrees` - Now requires authentication
- GET `/api/positions` - Now requires authentication

### Request Headers Required
- `Authorization: Bearer <jwt_token>` - Required for all protected endpoints

## Testing Considerations
- Test authentication flow (login, token validation)
- Test authorization (access without token, expired token)
- Test rate limiting (exceed limits)
- Test file encryption/decryption
- Test audit logging (verify logs are created)
- Test input sanitization (XSS attempts)
- Test error handling (don't expose sensitive info)

## Migration Strategy
1. Create migration for schema changes
2. Generate Prisma client
3. Deploy backend with new security features
4. Update frontend to include authentication
5. Existing data: Set createdBy to a default admin user or null (handle gracefully)

## Notes
- Authentication uses existing User model
- JWT tokens stored in localStorage (can be upgraded to httpOnly cookies)
- File encryption uses AES-256-GCM (industry standard)
- Audit logs stored in database for queryability
- Rate limits can be adjusted based on usage patterns
- Security headers configured via Helmet.js
- All security features are production-ready

