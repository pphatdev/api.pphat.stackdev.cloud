# API StackDev Cloud

A RESTful API built with Deno, Hono, and PostgreSQL featuring complete authentication and user management.

## Features

- ✅ User Authentication (Login, Logout, Refresh Token)
- ✅ User CRUD Operations
- ✅ JWT Token-based Authentication
- ✅ PostgreSQL Database Integration
- ✅ Password Hashing with bcrypt
- ✅ Input Validation with Zod
- ✅ Error Handling

## Tech Stack

- **Runtime**: Deno
- **Framework**: Hono
- **Database**: PostgreSQL
- **Validation**: Zod
- **Authentication**: JWT (djwt)
- **Password Hashing**: bcrypt

## Prerequisites

### Option 1: Docker (Recommended)
- Docker Engine 20.10+
- Docker Compose 2.0+

### Option 2: Local Development
- Deno 1.30 or higher
- PostgreSQL 12 or higher

## Setup

### 🐳 Docker Setup (Recommended)

**Quick Start:**
```bash
# Start all services (API + PostgreSQL)
docker-compose up -d

# View logs
docker-compose logs -f api

# Stop services
docker-compose down
```

**Production Deployment:**
```bash
# Copy and configure environment
cp .env.docker .env
# Edit .env with secure credentials

# Start production services
docker-compose -f docker-compose.prod.yml up -d
```

📖 See [DOCKER.md](./DOCKER.md) for complete Docker documentation.

### 💻 Local Development Setup

1. Clone the repository

2. Create a `.env` file from `.env.example`:
```bash
cp .env.example .env
```

3. Update the `.env` file with your database credentials and JWT secrets

4. Create a PostgreSQL database:
```sql
CREATE DATABASE stackdev;
```

5. Run the application:
```bash
deno task start
```

The database tables will be created automatically on first run.

## API Endpoints

### Authentication

- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user (invalidate refresh token)
- `POST /api/auth/logout-all` - Logout from all devices (requires auth)
- `POST /api/auth/refresh` - Refresh access token

### Users

- `POST /api/users` - Register new user (public)
- `GET /api/users/me` - Get current user (requires auth)
- `GET /api/users` - Get all users (requires auth)
- `GET /api/users/:id` - Get user by ID (requires auth)
- `PUT /api/users/:id` - Update user (requires auth)
- `DELETE /api/users/:id` - Delete user (requires auth)

## API Examples

### Register User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "name": "John Doe"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Get Current User
```bash
curl -X GET http://localhost:3000/api/users/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Refresh Token
```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

### Update User
```bash
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe"
  }'
```

### Logout
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

## Project Structure

```
├── config/
│   └── env.ts                 # Environment configuration
├── src/
│   ├── controllers/
│   │   ├── auth.controller.ts # Authentication controllers
│   │   └── user.controller.ts # User CRUD controllers
│   ├── interfaces/
│   │   └── user.ts           # TypeScript interfaces
│   ├── middlewares/
│   │   └── auth.middleware.ts # JWT authentication middleware
│   ├── models/
│   │   └── db.ts             # Database connection and initialization
│   ├── routes/
│   │   ├── auth.route.ts     # Authentication routes
│   │   └── user.route.ts     # User routes
│   ├── services/
│   │   ├── auth.service.ts   # Authentication business logic
│   │   └── user.service.ts   # User business logic
│   ├── utils/
│   │   ├── error.ts          # Custom error classes
│   │   ├── jwt.ts            # JWT utilities
│   │   ├── password.ts       # Password hashing utilities
│   │   └── validator.ts      # Zod validation schemas
│   ├── app.ts                # Application setup
│   └── server.ts             # Server entry point
├── .env.example              # Environment variables example
├── deno.json                 # Deno configuration
└── README.md
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| DB_HOST | PostgreSQL host | localhost |
| DB_PORT | PostgreSQL port | 5432 |
| DB_NAME | Database name | stackdev |
| DB_USER | Database user | postgres |
| DB_PASSWORD | Database password | postgres |
| JWT_ACCESS_SECRET | Secret for access tokens | (change in production) |
| JWT_REFRESH_SECRET | Secret for refresh tokens | (change in production) |
| PORT | Server port | 3000 |

## Security Notes

- Change JWT secrets in production
- Use strong passwords
- Access tokens expire in 15 minutes
- Refresh tokens expire in 7 days
- Passwords are hashed using bcrypt
- All user endpoints (except registration) require authentication

## License

MIT

