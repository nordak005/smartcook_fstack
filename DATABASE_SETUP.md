# Database Setup Guide

## PostgreSQL Credentials Explained

PostgreSQL credentials are authentication details needed to connect to your database:

- **Username**: Database user account (e.g., `postgres`, `myuser`)
- **Password**: User's password (e.g., `mypassword123`)
- **Host**: Server address (e.g., `localhost`, `192.168.1.100`)
- **Port**: Connection port (default: `5432`)
- **Database**: Specific database name (e.g., `smartcook_db`)

## Setup Options

### Option 1: Docker (Recommended for Development)

1. Install Docker Desktop
2. Run: `docker-compose up -d`
3. Your database will be available at `localhost:5432`
4. Credentials: `postgres:mypassword@localhost:5432/smartcook_db`

### Option 2: Local PostgreSQL Installation

1. Download PostgreSQL from https://www.postgresql.org/download/
2. Install with default settings
3. Set password for `postgres` user
4. Create database: `CREATE DATABASE smartcook_db;`
5. Update `main.py` with your credentials

### Option 3: Cloud Database (Production)

Popular free options:
- **Supabase**: https://supabase.com
- **Railway**: https://railway.app
- **Neon**: https://neon.tech

## Environment Variables

Create a `.env` file in your project root:

```
DATABASE_URL=postgresql://postgres:mypassword@localhost:5432/smartcook_db
```

## Testing Your Connection

Run your FastAPI app:
```bash
uvicorn main:app --reload
```

The app will automatically create the `users` table when it starts.

## Common Connection Strings

- Local: `postgresql://postgres:password@localhost:5432/smartcook_db`
- Cloud: `postgresql://user:pass@host:5432/database`
- With SSL: `postgresql://user:pass@host:5432/database?sslmode=require`















