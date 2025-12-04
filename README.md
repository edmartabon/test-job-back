# Customer Portal Backend (Express + MySQL)

Node.js/Express API that powers the Customer Portal MVP. It authenticates customers, fetches bookings from ServiceM8, exposes booking details/attachments, and persists booking messages in MySQL.

## Tech Stack

- Node.js 20+, Express.js, Sequelize (MySQL)
- JWT auth + bcrypt password hashing
- ServiceM8 REST API (jobs + attachments)
- Docker + docker-compose for local dev

## Prerequisites

- Node.js 20+ and npm (when running without Docker)
- Docker + Docker Compose (recommended workflow)
- ServiceM8 API token (get from ServiceM8: Settings > API & Add-ons)

## Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp env.example .env
```

| Key | Description |
| --- | --- |
| `APP_NAME` | Used by docker-compose to name containers. |
| `PORT` | API port exposed by docker (default `3000`). |
| `FRONTEND_ORIGIN` | Allowed CORS origins (comma separated, supports `*`). |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL connection details (`DB_PASS` supported for backwards compatibility). |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | JWT signing secret + expiry (e.g. `1h`). |
| `SERVICEM8_BASE_URL` | Usually `https://api.servicem8.com/api_1.0`. |
| `SERVICEM8_API_TOKEN` | **Required.** Your ServiceM8 API token (get from Settings > API & Add-ons). Used in `X-API-Key` header. |
| `SERVICEM8_DEBUG` | Optional. Set to `true` to enable debug logging of ServiceM8 requests. |

## Running with Docker (recommended)

```bash
cd back
docker-compose up -d --build
```

What happens:

- Builds the Express app, installs npm packages, runs pending migrations, then starts `npm run dev`.
- Starts a MySQL server (`db` service) and phpMyAdmin on port 8080.
- Because migrations run during container boot, schema changes stay in sync without manual intervention.

Logs:

```bash
docker-compose logs -f app
```

Stop everything:

```bash
docker-compose down
```

## Running locally without Docker

```bash
cd back
npm install
npm run migrate   # run once after configuring DB connection
npm run dev
```

Make sure a MySQL instance is available that matches your `.env` settings. Migrations manage schema creation; rerun `npm run migrate` whenever new migrations are added.

## Useful npm Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start API with nodemon. |
| `npm start` | Start API with Node. |
| `npm run migrate` | Apply all pending migrations using Sequelize CLI. |
| `npm run migrate:rollback` | Revert the latest migration batch. |
| `npm run make:migration <name>` | Scaffold a new migration file. |

## Database Migrations

1. Ensure `.env` points at your MySQL instance.
2. Run `npm run migrate` to apply the latest schema (Docker does this automatically on container start via `npm run docker:dev`).
3. To undo the last batch, run `npm run migrate:rollback`.
4. When introducing schema changes, create a migration stub with `npm run make:migration add-new-column`, update the generated file in `src/migrations`, then run the migrate command again.

## API Overview

Base URL: `http://localhost:PORT/api`

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create a customer (admin seeding only). |
| `POST` | `/api/auth/login` | Login with email + password + phone, returns JWT. |
| `GET` | `/api/bookings` | List bookings for the authenticated customer (ServiceM8 jobs). Supports `page` & `limit`. |
| `GET` | `/api/bookings/:id` | Booking details + attachments/message summary. |
| `GET` | `/api/bookings/:id/attachments` | Booking attachments (proxied from ServiceM8). |
| `GET` | `/api/bookings/:id/messages` | Persisted conversation for this booking. |
| `POST` | `/api/bookings/:id/messages` | Create a new customer message. Body: `{ "text": "Hello" }`. |

Response format (success):

```json
{
  "success": true,
  "data": { "id": 1, "...": "..." },
  "meta": { "count": 2 }
}
```

Errors bubble through a global handler:

```json
{
  "success": false,
  "error": {
    "message": "Invalid credentials.",
    "code": "INVALID_CREDENTIALS"
  }
}
```

## ServiceM8 Integration

- Real ServiceM8 endpoints used: `GET /job.json` for bookings and `GET /jobdocument.json` for attachments.
- `serviceM8Client` supports Basic Auth (username + API key) or OAuth token. Set the related env vars before running the server.
- Bookings are filtered by `client_uuid`, stored per customer in the database (`serviceM8ClientUuid`).
- When customers register via `/api/auth/register`, the backend automatically creates a ServiceM8 client (via `POST /client.json`) so that future bookings can be filtered correctly.

## Database Notes

- Schema is managed with Sequelize migrations (`src/migrations`). Run `npm run migrate` locally or rely on the Docker command that executes it automatically on container start.
- Messages persist to MySQL (`messages` table). Other domain data (bookings/attachments) stay transient and are fetched from ServiceM8 each request.
- If you previously used the auto-sync approach, drop the old tables (or manually add the missing columns) before running migrations so the schema lines up with the models.

## phpMyAdmin

Available at `http://localhost:8080` when Docker is running. Login with the DB credentials from `.env`.

## Troubleshooting

- **Missing ServiceM8 credentials** → API responds with `SERVICEM8_CONFIG_MISSING`. Set either username/API key or OAuth token.
- **CORS issues** → ensure `FRONTEND_ORIGIN` includes the exact origin (e.g. `http://localhost:3000`).
- **Database auth errors** → verify `.env` matches your MySQL server and the container has network access.
