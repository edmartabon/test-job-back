# TECH NOTES – Customer Portal Backend

## Delivered Scope

- JWT authentication with email + password + phone challenges using bcrypt hashing.
- Protected booking endpoints that pull live data from ServiceM8 (`job.json` and `jobdocument.json`).
- Message persistence layer (MySQL via Sequelize) with CRUD endpoints.
- Consistent JSON response shape + centralized validation/error handling.
- Configurable CORS for a localhost Next.js frontend.
- Docker Compose workflow (Express app, MySQL, phpMyAdmin) plus plain Node workflow, now with automatic migrations on container start.
- Documentation + environment scaffolding for all required secrets.

## Key Decisions & Assumptions

1. **ServiceM8 filtering** – Bookings filter by `client_uuid`, stored on each user as `serviceM8ClientUuid`. This matches the ServiceM8 job payload in production; if your tenant uses another field, adjust the filter in `bookingService`.
2. **ServiceM8 auth** – Client supports either Basic Auth (username + API key) or OAuth bearer tokens. The backend simply proxies credentials from environment variables rather than storing them per user.
3. **Auto client provisioning** – On registration the backend calls `POST /client.json` to insert a ServiceM8 client record and stores the returned UUID against the new user.
4. **Schema management** – The database now relies on Sequelize migrations (automatically executed in Docker). Previously we used `sequelize.sync()`.
4. **Message ownership** – Customers can only see messages tied to their `bookingId` **and** `userId`. Staff-originated replies could be inserted later via back-office tooling while preserving the `senderType`.
5. **Pagination** – `/api/bookings` accepts `page` & `limit` (max 50) and passes `records_per_page` to ServiceM8. Attachments/messages return all records for simplicity.
6. **Attachment summary** – Booking detail endpoint calls both attachments + messages to compute summary counts. The frontend should use the dedicated endpoints when the full lists are required.

## Possible Next Steps

1. Add structured seed scripts + CI migration checks.
2. Expand login/registration flows (invite emails, password reset, multi-factor).
3. Cache ServiceM8 responses per user to reduce API load and improve latency.
4. Add staff reply capabilities and webhook ingestion for ServiceM8 updates.
5. Harden observability (structured logging, tracing, production-ready health checks).

## AI Assistance

AI (OpenAI Codex CLI) helped brainstorm API shapes, remember ServiceM8 endpoint names, and scaffold boilerplate (validators, controllers, docs). All generated code was reviewed and adapted manually to ensure correctness and clarity.
