# Database Configuration

## Database System
PostgreSQL running in Docker container

## Docker Configuration
- **Image**: postgres (latest)
- **Container Name**: ai4devs-lab-ides-202510-ro-db-1
- **Restart Policy**: always
- **Port Mapping**: 5435:5432 (host:container)
  - **Note**: Non-standard port 5435 used to avoid collision with existing PostgreSQL on port 5432

## Connection Details
- **Host**: localhost
- **Port**: 5435 (external), 5432 (internal container)
- **User**: LTIdbUser
- **Password**: D1ymf8wyQEGthFR1E9xhCq
- **Database**: LTIdb

## Prisma Configuration
- **Provider**: PostgreSQL
- **Client Generator**: prisma-client-js
- **Connection String**: From `DATABASE_URL` environment variable
- **Schema Location**: `backend/prisma/schema.prisma`

## Current Schema
```prisma
model User {
  id           String   @id @default(uuid())
  email        String   @unique
  name         String
  surname      String
  passwordHash String
}
```

## Prisma Commands
- `npx prisma init`: Initialize Prisma in a project
- `npx prisma generate`: Generate Prisma Client
- `npx prisma migrate`: Run database migrations
- `npx prisma studio`: Open Prisma Studio (database GUI)

## Migration Scripts (package.json)
- `npm run migrate:dev`: Create and apply a new migration (development)
- `npm run migrate:deploy`: Apply pending migrations (production-safe)
- `npm run migrate:status`: Check migration status

## Environment Variables
Backend `.env` file should contain:
```
DATABASE_URL="postgresql://LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@localhost:5435/LTIdb"
```

## Docker Commands
- **Start**: `docker-compose up -d` (detached mode)
- **Stop**: `docker-compose down`
- **Status**: `docker ps` (check running containers)
- **Logs**: `docker-compose logs db`

## Password Security

User passwords are stored securely using bcrypt hashing.

**Password Utilities:**
- Location: `backend/src/utils/password.ts`
- `hashPassword(plainPassword: string): Promise<string>` - Hash a password using bcrypt
- `verifyPassword(plainPassword: string, hash: string): Promise<boolean>` - Verify a password against its hash

**Security Notes:**
- Passwords are never stored in plain text
- Use `passwordHash` field in User model (never store plain passwords)
- bcrypt uses 10 salt rounds (configurable in password.ts)
- Always hash passwords before storing in database
- Use `verifyPassword` to check passwords during authentication

## Important Notes
- Port 5435 is intentionally non-standard to avoid conflicts
- Database credentials are defined in docker-compose.yml
- Prisma Client must be regenerated after schema changes
- Connection string format: `postgresql://USER:PASSWORD@HOST:PORT/DATABASE`

## Automatic Migrations on Startup

The Express server automatically runs pending migrations before starting. This ensures the database schema is always up-to-date.

**Implementation:**
- Migration runner: `backend/src/migrations/runMigrations.ts`
- Runs automatically when server starts (before `app.listen()`)
- Uses `prisma migrate deploy` (production-safe, only applies pending migrations)
- Server will not start if migrations fail (exits with error code 1)

**Behavior:**
- On startup, checks for pending migrations
- Applies any pending migrations automatically
- Logs migration status to console
- Prevents server from starting if migrations fail

## Migration Workflow

### Development Workflow
1. Update `schema.prisma` with your changes
2. Run `npm run migrate:dev -- --name migration_name` (creates and applies migration)
3. Prisma Client auto-generates after migration
4. Server will verify migrations are up-to-date on next startup

### Production Workflow
1. Migrations run automatically on server startup
2. Or run manually before starting: `npm run migrate:deploy`
3. Server verifies migrations are up-to-date before accepting requests

### Manual Migration Commands
- **Create migration**: `npm run migrate:dev -- --name migration_name`
- **Apply pending migrations**: `npm run migrate:deploy`
- **Check status**: `npm run migrate:status`

