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
```typescript
// Global error handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.status(500).send('Something broke!');
});
```

### Frontend
- Use try-catch for async operations
- Handle errors in component state
- Display user-friendly error messages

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
- JSON for API responses (when implemented)
- Consistent error response structure
- Status codes: 200 (success), 400 (bad request), 500 (server error)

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

## Common Commands Reference
- `cmd /c npm <command>`: Run npm on Windows PowerShell
- `docker-compose up -d`: Start Docker services
- `npx prisma migrate dev`: Create database migration
- `npm run build`: Build for production
- `npm run dev`: Start development server

