# Docker Setup Guide

This guide explains how to run the StackDev API using Docker and Docker Compose.

## Prerequisites

- Docker Engine 20.10+
- Docker Compose 2.0+

## Quick Start (Development)

1. **Start all services:**
   ```bash
   docker-compose up -d
   ```

2. **View logs:**
   ```bash
   docker-compose logs -f api
   ```

3. **Stop all services:**
   ```bash
   docker-compose down
   ```

## Production Deployment

1. **Create environment file:**
   ```bash
   cp .env.docker .env
   ```

2. **Edit `.env` with secure values:**
   ```bash
   nano .env
   # Update DB_PASSWORD, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET
   ```

3. **Start production services:**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d
   ```

## Docker Commands

### Build and Start

```bash
# Build and start in detached mode
docker-compose up -d --build

# Build only
docker-compose build

# Start without building
docker-compose up -d
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f api
docker-compose logs -f postgres
```

### Stop and Remove

```bash
# Stop services
docker-compose stop

# Stop and remove containers
docker-compose down

# Remove containers and volumes (WARNING: deletes database data)
docker-compose down -v
```

### Database Operations

```bash
# Access PostgreSQL shell
docker-compose exec postgres psql -U postgres -d stackdev

# Run SQL file
docker-compose exec -T postgres psql -U postgres -d stackdev < backup.sql

# Backup database
docker-compose exec postgres pg_dump -U postgres stackdev > backup.sql

# Restore database
docker-compose exec -T postgres psql -U postgres stackdev < backup.sql
```

### Container Management

```bash
# List running containers
docker-compose ps

# Restart a service
docker-compose restart api

# Access container shell
docker-compose exec api sh
docker-compose exec postgres sh

# View container resource usage
docker stats
```

## Health Checks

The PostgreSQL container includes a health check that ensures the database is ready before starting the API.

Check health status:
```bash
docker-compose ps
```

## Volumes

- `postgres_data`: Persists PostgreSQL database data
- Source code volumes (development only): Hot reload support

## Networks

All services communicate via the `stackdev_network` bridge network.

## Environment Variables

### Development (docker-compose.yml)
Uses default values suitable for local development.

### Production (docker-compose.prod.yml)
Requires `.env` file with secure credentials:
- `DB_NAME`: Database name
- `DB_USER`: Database user
- `DB_PASSWORD`: Database password (REQUIRED)
- `JWT_ACCESS_SECRET`: JWT access token secret (REQUIRED)
- `JWT_REFRESH_SECRET`: JWT refresh token secret (REQUIRED)
- `PORT`: Server port (default: 3000)

## Port Mappings

- **3000**: API HTTP server
- **5432**: PostgreSQL database

## Troubleshooting

### API cannot connect to database

```bash
# Check if postgres is healthy
docker-compose ps

# Check postgres logs
docker-compose logs postgres

# Restart services
docker-compose restart
```

### Permission issues

```bash
# Reset volumes
docker-compose down -v
docker-compose up -d
```

### Build cache issues

```bash
# Rebuild without cache
docker-compose build --no-cache
docker-compose up -d
```

### View detailed logs

```bash
# All logs
docker-compose logs --tail=100

# API only
docker-compose logs --tail=100 api
```

## Security Best Practices

1. **Never commit `.env` files** with production credentials
2. **Use strong passwords** for database and JWT secrets
3. **Regularly update** Docker images:
   ```bash
   docker-compose pull
   docker-compose up -d
   ```
4. **Monitor logs** for suspicious activity
5. **Use Docker secrets** in production environments
6. **Run containers as non-root** users where possible
7. **Scan images** for vulnerabilities:
   ```bash
   docker scan stackdev_api
   ```

## Multi-stage Build (Optional)

For smaller production images, you can modify the Dockerfile to use multi-stage builds:

```dockerfile
# Build stage
FROM denoland/deno:1.46.3 AS builder
WORKDIR /app
COPY . .
RUN deno cache src/server.ts

# Production stage
FROM denoland/deno:1.46.3
WORKDIR /app
COPY --from=builder /app .
EXPOSE 3000
CMD ["deno", "run", "--allow-net", "--allow-env", "--allow-read", "src/server.ts"]
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Docker Build and Push

on:
  push:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Build Docker image
        run: docker build -t stackdev-api .
      
      - name: Run tests
        run: docker-compose run --rm api deno test
      
      - name: Push to registry
        run: |
          echo "${{ secrets.DOCKER_PASSWORD }}" | docker login -u "${{ secrets.DOCKER_USERNAME }}" --password-stdin
          docker push stackdev-api
```

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Deno Docker Documentation](https://deno.land/manual/tools/docker)
