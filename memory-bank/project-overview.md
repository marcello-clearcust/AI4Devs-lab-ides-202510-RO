# Project Overview

## Project Name
LTI - Talent Tracking System / Sistema de Seguimiento de Talento

## Project Type
Full-stack application with React frontend and Express backend

## Technology Stack
- **Frontend**: React 18.3.1, TypeScript 4.9.5, Create React App
- **Backend**: Express 4.19.2, TypeScript 4.9.5, Node.js
- **Database**: PostgreSQL (via Docker)
- **ORM**: Prisma 5.13.0
- **API Documentation**: Swagger (swagger-jsdoc, swagger-ui-express)

## Project Structure
```
/
├── backend/          # Express backend server
│   ├── src/         # TypeScript source code
│   ├── prisma/      # Prisma schema and migrations
│   └── dist/        # Compiled JavaScript output
├── frontend/        # React frontend application
│   ├── src/         # React source code
│   ├── public/      # Static assets
│   └── build/       # Production build output
├── memory-bank/     # Memory bank files for AI context
├── docker-compose.yml
└── README.md
```

## Key Ports
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3010
- **PostgreSQL**: localhost:5435 (non-standard port to avoid collision with existing PostgreSQL instance on 5432)

## Development Environment
- **OS**: Windows (PowerShell)
- **Package Manager**: npm
- **PowerShell Execution Policy**: Use `cmd /c` prefix for npm commands to bypass execution policy restrictions

## Important Notes
- PostgreSQL port changed from standard 5432 to 5435 to avoid port collision
- PowerShell execution policy may block npm scripts - use `cmd /c npm <command>` as workaround
- Project uses TypeScript for both frontend and backend
- Prisma is used for database ORM and migrations

