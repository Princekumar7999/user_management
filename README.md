# Requip User Management

A full-stack user management assignment with a MySQL-backed REST API and a React UI.

## Stack

- Backend: TypeScript, Express, Prisma, MySQL, Vitest, Supertest
- Frontend: React, Vite, TypeScript

## What is included

- Create, update, list with pagination, and soft delete APIs for `User`
- Validation for email, Aadhaar, PAN, phone numbers, and date fields
- MySQL schema and Docker Compose setup
- React UI for CRUD operations and pagination
- Service-layer unit tests and route-level tests
- Notes on pain points, best practices, and learnings

## Local setup

1. Start MySQL:

```bash
docker compose up -d mysql
```

2. Configure the backend environment:

```bash
cp backend/.env.example backend/.env
```

3. Apply the database schema:

```bash
npm run db:migrate
```

4. Run the backend and frontend:

```bash
npm run dev:backend
npm run dev:frontend
```

## API

- `POST /api/users`
- `PUT /api/users/:id`
- `GET /api/users?page=1&limit=10&search=alice`
- `GET /api/users/:id`
- `DELETE /api/users/:id`

## Notes

The backend uses soft delete so records remain auditable. Pagination and search always exclude deleted users.