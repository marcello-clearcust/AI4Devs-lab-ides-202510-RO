# Architecture Decisions

## Port Selection
- **Frontend**: 3000 (standard React dev server port)
- **Backend**: 3010 (custom port to avoid conflicts)
- **PostgreSQL**: 5435 (non-standard to avoid collision with existing PostgreSQL on 5432)

## Technology Choices

### Frontend
- **React 18.3.1**: Modern React with hooks support
- **Create React App**: Quick setup, but deprecated (still functional)
- **TypeScript**: Type safety and better developer experience

### Backend
- **Express**: Lightweight, flexible Node.js framework
- **TypeScript**: Type safety and modern JavaScript features
- **Prisma**: Type-safe ORM with excellent TypeScript support
- **Swagger**: API documentation (swagger-jsdoc, swagger-ui-express)

### Database
- **PostgreSQL**: Robust relational database
- **Docker**: Easy setup and isolation
- **Prisma**: Type-safe database access

## Project Structure Decisions

### Separation of Concerns
- Frontend and backend in separate directories
- Clear separation allows independent deployment
- Shared types/interfaces can be added later if needed

### Build Output
- Backend: `dist/` directory for compiled JavaScript
- Frontend: `build/` directory for production assets
- Both excluded from version control

### Configuration Files
- TypeScript configs separate for frontend/backend
- Different compilation targets (ES5 for compatibility)
- Prisma schema in backend directory (database concern)

## Development Decisions

### Hot Reload
- Backend: `ts-node-dev` for TypeScript hot reload
- Frontend: CRA built-in hot reload
- Both restart automatically on file changes

### Error Handling
- Backend: Global error handler middleware
- Returns plain text errors (can be enhanced to JSON)
- Logs errors to console

### API Design
- RESTful API structure (Express routes)
- Swagger documentation for API endpoints
- Default route returns simple greeting

## Security Architecture

### Authentication & Authorization
- JWT-based authentication implemented
- Protected routes require valid JWT token
- User roles: RECRUITER (default)
- See [security.md](security.md#authentication) for details

### File Security
- CV files encrypted with AES-256-GCM before storage
- Encryption keys stored in environment variables
- IV and AuthTag stored separately in database
- See [security.md](security.md#file-encryption) for details

### Input Security
- Global input sanitization middleware
- Prevents XSS attacks
- Error message sanitization
- See [security.md](security.md#input-sanitization) for details

### Rate Limiting
- Different limits for different endpoint types
- Prevents API abuse and brute-force attacks
- See [security.md](security.md#rate-limiting) for details

### Audit Logging
- All sensitive operations logged
- Tracks user actions, IP addresses, user agents
- See [security.md](security.md#audit-logging) for details

## API Design Decisions

### Response Format Standardization
- **Success with data**: `{ data: [...] }` or `{ data: {...} }`
- **Success with message**: `{ message: "...", data: {...} }`
- **Error responses**: `{ message: "...", errors: { field: "error" } }`
- Consistent format across all endpoints

### Error Handling Architecture
- Centralized error handler middleware
- Structured error responses
- Error message sanitization
- Server-side logging with full details
- See [security.md](security.md#error-handling) for details

## File Upload Architecture

### Flow
1. Frontend validates file type and size (UX)
2. File sent via multipart/form-data
3. Multer middleware validates type and size (security)
4. File encrypted with AES-256-GCM
5. Encrypted file, IV, and AuthTag stored in database

### Storage Strategy
- Files stored as BLOBs in PostgreSQL
- Encrypted before storage
- Metadata (filename, type) stored separately
- See [security.md](security.md#file-upload-security) for details

## Future Considerations
- Add more granular authorization (role-based access control)
- Implement file scanning for malware
- Add API versioning
- Consider adding shared types package
- Add CI/CD pipeline
- Environment-specific configurations
- Implement file download with decryption

## Code Style
- TypeScript strict mode enabled
- ESLint and Prettier configured (backend)
- Consistent naming conventions
- Type safety prioritized

