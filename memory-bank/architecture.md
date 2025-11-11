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

## Future Considerations
- Add authentication/authorization
- Implement proper error response format (JSON)
- Add request validation middleware
- Consider adding shared types package
- Add CI/CD pipeline
- Environment-specific configurations

## Code Style
- TypeScript strict mode enabled
- ESLint and Prettier configured (backend)
- Consistent naming conventions
- Type safety prioritized

