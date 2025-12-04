# Quick Reference - Docker Commands

## 🚀 Quick Start

```bash
# Start everything (fastest way)
docker-compose up -d

# View logs
docker-compose logs -f api

# Test the API
curl http://localhost:3000/health
```

## 📝 Common Commands

### Using Docker Compose
```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Restart
docker-compose restart

# Rebuild and start
docker-compose up -d --build
```

### Using Make (if available)
```bash
# Start
make up

# Stop
make down

# Logs
make logs

# Shell access
make shell

# Database shell
make db-shell

# Clean everything
make clean
```

## 🔧 Troubleshooting

```bash
# Check service status
docker-compose ps

# View all logs
docker-compose logs --tail=100

# Restart API
docker-compose restart api

# Rebuild from scratch
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

## 🗄️ Database Access

```bash
# PostgreSQL shell
docker-compose exec postgres psql -U postgres -d stackdev

# Backup database
docker-compose exec postgres pg_dump -U postgres stackdev > backup.sql

# Restore database
docker-compose exec -T postgres psql -U postgres stackdev < backup.sql
```

## 📊 API Testing

```bash
# Health check
curl http://localhost:3000/health

# Register user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123","name":"Test User"}'

# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

## 🎯 Production

```bash
# Setup
cp .env.docker .env
# Edit .env with secure values

# Start production
docker-compose -f docker-compose.prod.yml up -d

# Or with Make
make prod-up
```

## Port Mappings

- **3000** → API Server
- **5432** → PostgreSQL Database
