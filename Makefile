.PHONY: help build up down restart logs shell db-shell test clean

# Default target
help:
	@echo "Available commands:"
	@echo "  make build       - Build Docker images"
	@echo "  make up          - Start all services"
	@echo "  make down        - Stop all services"
	@echo "  make restart     - Restart all services"
	@echo "  make logs        - View API logs"
	@echo "  make shell       - Access API container shell"
	@echo "  make db-shell    - Access PostgreSQL shell"
	@echo "  make test        - Run tests"
	@echo "  make clean       - Remove containers and volumes"
	@echo "  make prod-up     - Start production services"
	@echo "  make prod-down   - Stop production services"

# Development commands
build:
	docker-compose build

up:
	docker-compose up -d

down:
	docker-compose down

restart:
	docker-compose restart

logs:
	docker-compose logs -f api

logs-all:
	docker-compose logs -f

shell:
	docker-compose exec api sh

db-shell:
	docker-compose exec postgres psql -U postgres -d stackdev

test:
	docker-compose exec api deno test

clean:
	docker-compose down -v

# Production commands
prod-up:
	docker-compose -f docker-compose.prod.yml up -d

prod-down:
	docker-compose -f docker-compose.prod.yml down

prod-logs:
	docker-compose -f docker-compose.prod.yml logs -f api

prod-restart:
	docker-compose -f docker-compose.prod.yml restart

# Database commands
db-backup:
	docker-compose exec postgres pg_dump -U postgres stackdev > backup_$$(date +%Y%m%d_%H%M%S).sql
	@echo "Database backed up to backup_$$(date +%Y%m%d_%H%M%S).sql"

db-restore:
	@read -p "Enter backup file name: " file; \
	docker-compose exec -T postgres psql -U postgres stackdev < $$file

# Status
status:
	docker-compose ps

# Health check
health:
	@echo "Checking API health..."
	@curl -s http://localhost:3000/health | jq .
