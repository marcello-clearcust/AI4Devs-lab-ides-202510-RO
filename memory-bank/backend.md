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
- Global error handler middleware configured
- Returns plain text error responses (500 status)
- Logs errors to console

## Development Notes
- Uses `ts-node-dev` for development with auto-reload
- TypeScript compilation required before production deployment
- Prisma Client must be generated after schema changes

