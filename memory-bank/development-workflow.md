# Development Workflow

## Initial Setup

### 1. Install Dependencies
```bash
# Frontend
cd frontend
cmd /c npm install

# Backend
cd ../backend
cmd /c npm install
```

**Note**: Use `cmd /c` prefix on Windows PowerShell to bypass execution policy restrictions.

### 2. Start Docker Database
```bash
# From project root
docker-compose up -d
```

### 3. Setup Prisma
```bash
cd backend
cmd /c npm run prisma:generate
```

### 4. Build Backend
```bash
cd backend
cmd /c npm run build
```

## Development Mode

### Backend Development
```bash
cd backend
cmd /c npm run dev
```
- Runs on http://localhost:3010
- Uses `ts-node-dev` for hot reload
- Auto-restarts on file changes

### Frontend Development
```bash
cd frontend
cmd /c npm start
```
- Runs on http://localhost:3000
- Hot reload enabled
- Opens browser automatically

## Production Build

### Backend Production
```bash
cd backend
cmd /c npm run build
cmd /c npm start
```
Or use combined command:
```bash
cmd /c npm run start:prod
```

### Frontend Production
```bash
cd frontend
cmd /c npm run build
```
- Creates optimized build in `build/` directory
- Can be served with static server: `serve -s build`

## Testing

### Backend Tests
```bash
cd backend
cmd /c npm test
```

### Frontend Tests
```bash
cd frontend
cmd /c npm test
```

## Database Migrations

### Create Migration
```bash
cd backend
npx prisma migrate dev --name migration_name
```

### Generate Prisma Client
```bash
cd backend
cmd /c npm run prisma:generate
```

### Open Prisma Studio
```bash
cd backend
npx prisma studio
```

## Common Workflows

### Full Stack Development
1. Start Docker: `docker-compose up -d`
2. Terminal 1 - Backend: `cd backend && cmd /c npm run dev`
3. Terminal 2 - Frontend: `cd frontend && cmd /c npm start`

### After Schema Changes
1. Update `backend/prisma/schema.prisma`
2. Run migration: `npx prisma migrate dev --name change_name`
3. Prisma Client auto-generates
4. Restart backend server

### After Pulling Changes
1. Install dependencies: `cmd /c npm install` (both frontend/backend)
2. Generate Prisma Client: `cd backend && cmd /c npm run prisma:generate`
3. Start services as usual

## PowerShell Execution Policy Workaround
On Windows PowerShell, if you encounter execution policy errors:
- Use `cmd /c npm <command>` instead of `npm <command>`
- Or run commands in Command Prompt (cmd.exe) instead
- Or change execution policy: `Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser`

## Environment Variables
- Backend `.env` should contain `DATABASE_URL`
- Frontend can use `.env` for API endpoints
- Never commit `.env` files to version control

