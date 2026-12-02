# Environment Configuration and Startup Verification

This guide describes local environment configuration and backend startup checks for Wedding Planner. For installation, migrations, seeding, and database shutdown, see [Development Guide](./DEVELOPMENT.md).

## Environment files

Run from the repository root on a fresh setup only (do not overwrite existing local configuration):

```bash
cp .env.example .env
cp server/.env.example server/.env
```

Keep real `.env` files out of version control. Commit only example files containing placeholders. Replace the sample password in both local files with matching credentials. Existing PostgreSQL volumes retain their initialized credentials.

### Root `.env`

```dotenv
POSTGRES_USER=wedding_user
POSTGRES_PASSWORD=replace_with_secure_password
POSTGRES_DB=wedding_planner
POSTGRES_PORT=5433
```

Docker Compose uses these variables to configure PostgreSQL 17. The database listens on container port 5432 and is exposed on the configured host port, bound to 127.0.0.1. The Compose fallback host port is 5432 if POSTGRES_PORT is unset; the example explicitly selects 5433.

### Backend `server/.env`

```dotenv
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://wedding_user:replace_with_secure_password@localhost:5433/wedding_planner?schema=public"
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_secure_random_secret
```

| Variable | Purpose | Current behavior |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | Required and must not be blank at the server entry point. |
| `PORT` | HTTP listening port | Converted to a number; falsy conversion results fall back to 3000. |
| `NODE_ENV` | Runtime environment | Documented convention; not explicitly validated by the entry point. |
| `CLIENT_URL` | Intended frontend origin | Reserved for future CORS configuration; not enforced by the current app. |
| `JWT_SECRET` | Intended authentication secret | Future feature placeholder; not currently required or validated. |

The database username, password, name and host port must match the root configuration and the initialized database. URL-encode reserved characters in the password within DATABASE_URL. Never log the complete connection string or commit real credentials.

## Environment loading and validation

`server/src/server.ts` imports `dotenv/config`, reads `PORT`, and checks that `DATABASE_URL` is present and nonblank before calling `app.listen()`. Run backend commands from `server/` so dotenv resolves the correct `.env` file. Existing process environment variables take precedence over dotenv values by default.

The Prisma runtime module (`server/lib/prisma.ts`) and Prisma CLI configuration (`server/prisma7.config.ts`) also load dotenv. The server entry-point check does not run before imported modules are evaluated and does not cover scripts that import the app directly.

The current implementation does not strictly validate the port range or URL syntax, nor does it guarantee a reachable database before opening the HTTP listener. Database readiness is checked separately by `GET /health`. A nonnumeric or zero PORT falls back to 3000; other invalid numeric values may cause the listener to fail. Use an integer port from 1 to 65535.

## Verify startup

### 1. Start the database

From the repository root:

```bash
docker compose up -d
docker compose ps
```

Wait until the postgres service is healthy. Do not remove database volumes to troubleshoot configuration problems.

### 2. Prepare the backend

From the repository root:

```bash
cd server
npm install
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npm run typecheck
npm run test:smoke
```

The explicit Prisma config path matches the current repository filename. Apply migrations only to the intended local development database. Seeding is optional and not required for the health checks.

The smoke test starts the Express app on an ephemeral port, checks liveness and database readiness, and disconnects Prisma. Expected success message: `✅ Smoke test passed!`. It does not exercise the `server.ts` entry point or its environment validation.

### 3. Start the actual server

From `server/`:

```bash
npm run dev
```

Expected output with the example configuration:

```text
Server running at http://localhost:3000
```

In a separate terminal:

```bash
curl -i http://localhost:3000/
curl -i http://localhost:3000/health/live
curl -i http://localhost:3000/health
```

| Endpoint | Expected status | Expected response |
|---|---|---|
| `/` | 200 | API welcome message |
| `/health/live` | 200 | `status: ok`, uptime, timestamp |
| `/health` | 200 | `status: ok`, `database: connected`, uptime, timestamp |
| `/health` (database unavailable) | 503 | `status: error`, `database: unreachable`, timestamp |

The health endpoints use `Cache-Control: no-store`. Readiness runs `SELECT 1` with a two-second timeout race; it does not verify the entire database schema.

### 4. Verify environment behavior

Stop the development server with Ctrl+C before each test. Run the following from `server/` on macOS/Linux. Inline environment overrides avoid editing or exposing `.env`.

```bash
PORT=3001 npm run dev
```

Confirm the listener starts on port 3001 and `curl -i http://localhost:3001/health/live` returns 200. Stop the server.

```bash
PORT= npm run dev
```

Confirm the listener falls back to port 3000. Stop the server.

```bash
DATABASE_URL= npx tsx src/server.ts
```

Expected: startup fails without opening the listener, with `DATABASE_URL environment variable is required` (or an earlier initialization error from an imported module). The one-shot command avoids watch mode remaining active after failure. An earlier initialization error indicates validation should be moved before Prisma initialization for a consistent message.

Restart normally with `npm run dev`.

### 5. Optional database failure check

With the backend running against the local Docker database, use another terminal at the repository root:

```bash
docker compose stop postgres
curl -i http://localhost:3000/health/live
curl -i http://localhost:3000/health
docker compose start postgres
```

Expect liveness 200 and readiness 503 while PostgreSQL is stopped. After PostgreSQL is healthy, readiness should return 200 again. Adjust the URL if using a different HTTP port. Do not perform this test against shared databases.

## Troubleshooting

- Missing DATABASE_URL: verify `server/.env` exists, the value is nonblank, and the command runs from `server/`.
- Database unreachable: verify Docker health, credentials, database name and host port. Changing the root password does not change credentials in an existing volume.
- Port already in use: on macOS run `lsof -nP -iTCP:3000 -sTCP:LISTEN`, or set another valid PORT and restart.
- Prisma configuration not found: use `--config prisma7.config.ts` while the nonstandard config filename remains in use.
- Generated client missing: run Prisma generate before typechecking or starting the API.
- Environment changes not reflected: stop and restart the server; check for shell environment overrides.

## Startup acceptance checklist

Complete these checks locally before merging environment-related changes:

- [ ] Both example files document the current configuration without real secrets.
- [ ] PostgreSQL starts and reports healthy.
- [ ] Prisma client generation and migrations succeed.
- [ ] `npm run typecheck` passes.
- [ ] `npm run test:smoke` passes.
- [ ] Actual server starts and all three endpoints return HTTP 200.
- [ ] Custom PORT and fallback port work as expected.
- [ ] Empty DATABASE_URL prevents the server from listening.
- [ ] Database failure returns HTTP 503 from readiness (optional local failure test).

Record actual test results in the pull request. This checklist describes expected behavior, not a record of completed runtime tests.
