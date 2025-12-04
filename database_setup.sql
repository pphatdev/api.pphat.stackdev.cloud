-- Database setup script for PostgreSQL
-- Run this before starting the application

-- Create the database (run as postgres superuser or admin)
CREATE DATABASE stackdev;

-- Connect to the database
\c stackdev;

-- The application will automatically create these tables on first run:
-- 1. users table (id, email, password, name, created_at, updated_at)
-- 2. refresh_tokens table (id, user_id, token, expires_at, created_at)
-- 3. Indexes on refresh_tokens

-- Optional: Create a dedicated user for the application
-- CREATE USER stackdev_user WITH PASSWORD 'your_secure_password';
-- GRANT ALL PRIVILEGES ON DATABASE stackdev TO stackdev_user;
