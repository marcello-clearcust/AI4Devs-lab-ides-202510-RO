# Docker Configuration

## Docker Compose Setup
- **File**: `docker-compose.yml`
- **Version**: 3.1 (obsolete but functional)

## Services

### PostgreSQL Database (db)
- **Image**: postgres (latest)
- **Restart**: always
- **Port Mapping**: 5435:5435
- **Environment Variables**:
  - `POSTGRES_PASSWORD`: D1ymf8wyQEGthFR1E9xhCq
  - `POSTGRES_USER`: LTIdbUser
  - `POSTGRES_DB`: LTIdb

## Port Configuration
- **Host Port**: 5435
- **Container Port**: 5435
- **Reason**: Avoid collision with standard PostgreSQL port (5432) already in use

## Common Commands

### Start Services
```bash
docker-compose up -d
```
- `-d` flag runs containers in detached mode (background)

### Stop Services
```bash
docker-compose down
```

### View Logs
```bash
docker-compose logs db
docker-compose logs -f db  # Follow logs
```

### Check Status
```bash
docker ps
docker-compose ps
```

### Restart Service
```bash
docker-compose restart db
```

### Remove Containers and Volumes
```bash
docker-compose down -v  # Removes volumes too
```

## Network
- **Network Name**: ai4devs-lab-ides-202510-ro_default
- Created automatically by Docker Compose

## Important Notes
- Docker Compose version 3.1 is obsolete but still works
- Container runs PostgreSQL in detached mode
- Database data persists in Docker volumes
- Use port 5435 for all database connections
- Container automatically restarts on failure or system reboot

## Troubleshooting
- If port 5435 is in use, check with `netstat -ano | findstr :5435`
- View container logs if database won't start
- Ensure Docker Desktop is running on Windows
- Check Docker daemon status: `docker info`

