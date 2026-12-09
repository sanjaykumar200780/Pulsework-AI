# PulseWork workforce API

Express 5 and MongoDB API for users, employee profiles, teams, tasks, private uploads, AI drafts, and in-app notifications. Node.js 22 or newer is required.

## Local setup

1. Run `npm install` in this directory.
2. Copy `.env.example` to `.env`; keep the local file private.
3. Set a random `JWT_SECRET` of at least 32 characters. The API refuses to start without it.
4. Start MongoDB locally or provide `MONGODB_URI`. The default is `mongodb://127.0.0.1:27017/pulsework_workforce`.
5. Configure `CORS_ORIGINS` with the exact frontend origins, then run `npm run dev`.

The API listens on port 5000 by default. MongoDB database names are never printed alongside connection credentials. `CLOUDINARY_*` and `GEMINI_API_KEY` are optional until their features are used.

Set both `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the local `.env` to bootstrap an administrator at startup. The password must be 10–72 UTF-8 bytes and is never printed. If the account does not exist, it is created; an existing active account with that email is promoted without changing its password. New non-production databases also receive one idempotent sample employee profile.

## Authentication and request security

- Register and login with `/api/auth/register` and `/api/auth/login`. Public registration always creates a `user`; only the `user` and `admin` roles exist.
- Login and registration return a signed HS256 JWT in the JSON `token` field; it expires after 15 minutes and contains the account role. Send it as `Authorization: Bearer <token>` on authenticated requests. Roles always come from the account record, not from login input.
- Logout stores only a SHA-256 hash of the current token in MongoDB until its expiration. A TTL index automatically removes expired revocation records; startup ensures the required indexes exist.
- Bearer-token requests do not need CSRF protection because browsers do not attach the Authorization header automatically. Login and registration also do not require CSRF. Other legacy cookie-authenticated requests must send the readable `csrfToken` cookie value as `x-csrf-token` on state-changing requests.
- On logout, the current bearer token is revoked server-side and legacy token cookies are also cleared. Reusing the token returns `401`.
- Passwords use bcrypt cost `BCRYPT_COST` (default 12, minimum 10), and inputs over 72 UTF-8 bytes are rejected.
- Login/register are rate-limited. Protected requests reload the active account and its current role from MongoDB.
- CORS allows only `CORS_ORIGINS`, with credentials enabled. Development defaults include `http://localhost:5173` and `http://127.0.0.1:5173`.

## API reference

Base URL: `http://localhost:5000`

All paths below are shown as full URLs. Replace `:id` with the record's MongoDB ID. Send JSON bodies with `Content-Type: application/json`. For authenticated requests, use `Authorization: Bearer <token>` from login/register. Cookie-authenticated legacy requests must send the CSRF token for state-changing requests.

### Health and authentication

| Method | URL | Access |
|---|---|---|
| GET | `http://localhost:5000/api/health` | Public |
| GET | `http://localhost:5000/api/auth/csrf` | Public |
| POST | `http://localhost:5000/api/auth/register` | Public; rate limited |
| POST | `http://localhost:5000/api/auth/login` | Public; rate limited |
| GET | `http://localhost:5000/api/auth/me` | Authenticated |
| POST | `http://localhost:5000/api/auth/logout` | Authenticated |

`GET /api/health`, `GET /api/auth/csrf`, and `GET /api/auth/me` have no request body. `GET /api/auth/csrf` is only needed when using a legacy token cookie.

**POST `http://localhost:5000/api/auth/register`**

```json
{
  "name": "Taylor Example",
  "email": "taylor@example.com",
  "password": "A-safe-password-42"
}
```

**POST `http://localhost:5000/api/auth/login`**

```json
{
  "email": "taylor@example.com",
  "password": "A-safe-password-42"
}
```

The response contains the signed token and the account's current role. In Postman, copy `token` and send it as `Authorization: Bearer <token>` on protected requests. Public registration always assigns the `user` role; administrator access must be granted to the account separately.

```json
{
  "token": "<signed-jwt>",
  "user": {
    "id": "<user-id>",
    "name": "Taylor Example",
    "email": "taylor@example.com",
    "role": "user"
  }
}
```

**POST `http://localhost:5000/api/auth/logout`** has no request body.

### Tasks

| Method | URL | Access |
|---|---|---|
| GET | `http://localhost:5000/api/tasks` | Authenticated; results are scoped to the user |
| GET | `http://localhost:5000/api/tasks/stats` | Authenticated; scoped counts |
| POST | `http://localhost:5000/api/tasks` | Admin |
| PATCH | `http://localhost:5000/api/tasks/:id` | Owner or admin; assignees can update status only |
| DELETE | `http://localhost:5000/api/tasks/:id` | Task owner or admin |

The GET and DELETE requests have no request body. Only admins can create tasks or set/change `assignedEmployee`; the API enforces both restrictions independently of the frontend. Non-admin users retain access to their visible tasks and permitted status updates.

**POST `http://localhost:5000/api/tasks`**

```json
{
  "title": "Prepare project handoff",
  "description": "Document the key delivery details for the next project owner.",
  "dueDate": "2026-12-30",
  "priority": "Medium",
  "status": "Pending",
  "assignedEmployee": null,
  "team": null
}
```

**PATCH `http://localhost:5000/api/tasks/:id`**

```json
{
  "status": "In Progress",
  "priority": "High"
}
```

### Employees

| Method | URL | Access |
|---|---|---|
| GET | `http://localhost:5000/api/employees` | Authenticated |
| POST | `http://localhost:5000/api/employees` | Admin |
| PATCH | `http://localhost:5000/api/employees/:id` | Admin |
| DELETE | `http://localhost:5000/api/employees/:id` | Admin |

The GET and DELETE requests have no request body. Employees with task history cannot be deleted; deactivate them with PATCH instead.

**POST `http://localhost:5000/api/employees`**

```json
{
  "name": "Jordan Lee",
  "email": "jordan@example.com",
  "department": "Operations",
  "title": "Coordinator",
  "user": null,
  "active": true
}
```

**PATCH `http://localhost:5000/api/employees/:id`**

```json
{
  "title": "Senior Coordinator",
  "active": true
}
```

### Teams

| Method | URL | Access |
|---|---|---|
| GET | `http://localhost:5000/api/teams` | Authenticated; users see their teams |
| GET | `http://localhost:5000/api/teams/available-users` | Admin |
| POST | `http://localhost:5000/api/teams` | Admin |
| PATCH | `http://localhost:5000/api/teams/:id` | Admin |
| DELETE | `http://localhost:5000/api/teams/:id` | Admin |

The GET and DELETE requests have no request body. `GET /api/teams/available-users` returns active login accounts not in another active team; add `?teamId=<id>` when editing a team to identify its current members. `members` accepts employee or active user IDs. User IDs are linked to an existing employee profile by account or email, or create a linked employee profile with default title and department when none exists. An employee can belong to at most one active team. Teams with task history are deactivated instead of deleted.

Before deploying the active-team membership index, run a dry check and apply it against the intended database:

```powershell
npm run teams:migrate-membership-index -- --mode=dry-run
npm run teams:migrate-membership-index -- --mode=apply --confirm-db=pulsework_workforce
```

Replace `pulsework_workforce` with the database name in `MONGODB_URI`. Apply stops without modifying data if it finds duplicate active memberships; resolve those conflicts and rerun the check. Rollback requires the same database confirmation and reverting the model index declaration; otherwise application startup will recreate the index:

```powershell
npm run teams:migrate-membership-index -- --mode=rollback --confirm-db=pulsework_workforce
```

**POST `http://localhost:5000/api/teams`**

```json
{
  "name": "Operations Team",
  "members": [],
  "active": true
}
```

**PATCH `http://localhost:5000/api/teams/:id`**

```json
{
  "name": "Operations and Support",
  "members": [],
  "active": true
}
```

### User administration

All user administration endpoints require an admin account.

| Method | URL |
|---|---|
| GET | `http://localhost:5000/api/admin/users` |
| PATCH | `http://localhost:5000/api/admin/users/:id` |
| PATCH | `http://localhost:5000/api/admin/users/:id/role` |
| PATCH | `http://localhost:5000/api/admin/users/:id/status` |

The GET request has no request body.

**PATCH `http://localhost:5000/api/admin/users/:id`**

```json
{
  "role": "user",
  "status": "active"
}
```

**PATCH `http://localhost:5000/api/admin/users/:id/role`**

```json
{
  "role": "admin"
}
```

**PATCH `http://localhost:5000/api/admin/users/:id/status`**

```json
{
  "status": "disabled"
}
```

### Uploads

All upload endpoints require authentication and are scoped to the signed-in user's files.

| Method | URL | Request |
|---|---|---|
| GET | `http://localhost:5000/api/uploads` | No body |
| POST | `http://localhost:5000/api/uploads` | Multipart form with a `file` field |
| GET | `http://localhost:5000/api/uploads/:id/download` | No body; downloads the file |
| DELETE | `http://localhost:5000/api/uploads/:id` | No body |

For **POST `http://localhost:5000/api/uploads`**, use `multipart/form-data` with a file field named `file` (for example, `file=@report.pdf` in curl). Supported file types are PDF, JPEG, PNG, GIF, or WebP.

### AI

Both AI endpoints require authentication.

**POST `http://localhost:5000/api/ai/task-description`**

```json
{
  "title": "Review vendor contract",
  "context": "Check renewal terms, delivery dates, and open questions."
}
```

**POST `http://localhost:5000/api/ai/project-plan`**

```json
{
  "projectTitle": "Workspace migration",
  "prompt": "Plan the migration, including preparation, data transfer, and validation."
}
```

The project-plan endpoint also accepts `multipart/form-data` with optional text fields `projectTitle` and `prompt`, plus an optional PDF file field named `file`.

### Notifications

Notifications are scoped to the signed-in user.

| Method | URL | Request |
|---|---|---|
| GET | `http://localhost:5000/api/notifications` | No body |
| PATCH | `http://localhost:5000/api/notifications/:id/read` | No body |

## Real-time (Socket.IO)

The API attaches a Socket.IO server to the same HTTP server (`http://localhost:5000`) using the configured `CORS_ORIGINS` with credentials enabled. No additional required environment variables are needed.

### Authentication handshake

- Connect with `auth: { token: "<jwt>" }` using the HS256 bearer token from `/api/auth/login` or `/api/auth/register`. Query-string tokens are never read.
- Handshake verification enforces signature validity, `sub` ObjectId format, `exp` presence, token revocation (`RevokedToken`), and active user status. Failed handshakes are rejected with `Error("Authentication required")`.
- Connected sockets join room `user:<id>` (and `admins` when `role === "admin"`). Clients are receive-only; client-to-server events are ignored.
- Sockets automatically disconnect on `POST /api/auth/logout` (for that token), when an administrator changes the user's role or disables the account, and when the 15-minute token expires (`auth:expired`).

### Server-emitted events

| Event | Recipients | Payload |
|---|---|---|
| `notification:new` | `user:<id>` | Newly inserted notification object (same shape as `GET /api/notifications`; never re-emitted for duplicate `eventKey`) |
| `task:created` | `admins` + non-admin creator / active assigned user | Populated task object (same shape as `GET /api/tasks`) |
| `task:updated` | `admins` + non-admin creator / active assigned user | Populated task object (same shape as `GET /api/tasks`) |
| `task:deleted` | `admins` + non-admin creator / active assigned user | `{ "id": "<task-id>" }` |
| `auth:expired` | Expiring socket | No payload; emitted right before server-side disconnect |

Task statuses are `Pending`, `In Progress`, and `Completed`. Teams reference employee profiles; tasks reference creator, assigned employee, and team. Deleting an employee with task history returns 409; use `PATCH /api/employees/:id` with `{"active":false}` instead.

Uploads accept PDF, JPEG, PNG, GIF, or WebP only, validate the file signature, and default to a 10 MB limit. Set all three `CLOUDINARY_*` variables in the backend's local `.env` to enable file uploads; without them, upload and delete requests return a configuration error. Cloudinary URLs and identifiers are not returned; downloads are proxied through authenticated endpoints.

AI routes use `GEMINI_API_KEY` server-side. Project plans and task descriptions are validated drafts; AI output is never saved as a task automatically. PDF text extraction is supported for project-plan requests. Tests inject a fake provider and do not call Gemini.

## Environment

| Variable | Purpose | Default |
|---|---|---|
| `NODE_ENV` | Cookie security behavior | `development` |
| `PORT` | HTTP port | `5000` |
| `MONGODB_URI` | MongoDB connection | `mongodb://127.0.0.1:27017/pulsework_workforce` |
| `JWT_SECRET` | HS256 signing secret, 32+ chars | Required |
| `BCRYPT_COST` | bcrypt work factor, minimum 10 | `12` |
| `CORS_ORIGINS` | Comma-separated exact browser origins | localhost Vite origins |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud | Optional |
| `CLOUDINARY_API_KEY` | Cloudinary API key | Optional |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret | Optional |
| `GEMINI_API_KEY` | Gemini API key | Optional |
| `GEMINI_MODEL` | Gemini model name | `gemini-3.5-flash-lite` |
| `UPLOAD_MAX_BYTES` | Upload limit | `10485760` |
| `LOG_LEVEL` | Logging level (`error`, `warn`, `info`, `http`, `debug`, or `silent`) | `info` (`silent` in `test`) |
| `LOG_DIR` | Directory for log files | `./logs` |

Never put Cloudinary or Gemini credentials in frontend variables or source control. `.env` is ignored.

## Logging

The backend uses Winston with daily file rotation (`winston-daily-rotate-file`, 14-day retention, 20 MB per file). In `NODE_ENV=test`, logging defaults to `silent` and writes no log files.

### Log files

| File | Contents |
|---|---|
| `LOG_DIR/app.log` (and `app-YYYY-MM-DD.log`) | All log entries up to `LOG_LEVEL` (HTTP requests, lifecycle messages, security events, and error summaries without stack traces) |
| `LOG_DIR/error.log` (and `error-YYYY-MM-DD.log`) | Error-level entries including stack traces |
| `LOG_DIR/security.log` (and `security-YYYY-MM-DD.log`) | Security and audit events only |

### Request correlation & levels

- Every response includes an `X-Request-Id` header (`crypto.randomUUID()`), which also appears in HTTP, security, and error log entries for that request.
- `GET /api/health` is omitted from HTTP request logs to reduce noise.
- Status codes map to `info` (`2xx`/`3xx`), `warn` (`4xx`), and `error` (`5xx`).

### Security events

- Authentication: `auth.register.success`, `auth.register.conflict`, `auth.login.success`, `auth.login.failed`, `auth.login.suspicious` (5+ failed logins from one IP within 15 minutes), `auth.logout`, `auth.token.rejected` (`missing`, `invalid`, `expired`, `revoked`, `user_inactive`)
- Protection & access control: `rate_limit.exceeded`, `authorization.denied`, `csrf.missing`, `csrf.invalid`, `cors.rejected`
- Administration: `admin.role.changed`, `admin.user.status.changed`
- Files & tasks: `upload.created`, `upload.downloaded`, `upload.deleted`, `task.created`, `task.updated`, `task.completed`, `task.deleted`

### Never logged

- Passwords, password hashes, JWTs, `Authorization` or `Cookie` headers, CSRF tokens, Cloudinary/Gemini API keys, request bodies, query strings, file contents, or AI prompts.
- Full email addresses are never logged; user IDs or masked addresses (`j***@example.com`) are logged instead.
- Stack traces are written only to `error.log` and never returned in HTTP responses.

### Reading logs (Windows PowerShell)

```powershell
Get-Content logs/security.log -Tail 20
Get-Content logs/app.log -Tail 20
Get-Content logs/error.log -Tail 20
```

## Tests and checks

Run `npm test` and `npm run check`. API tests use an isolated in-memory database named `pulsework_workforce_test`; teardown drops only that test database. They mock Cloudinary and AI provider operations.

## Assignment migration safety

`npm run tasks:migrate` performs a read-only dry run by default. Review its counts before applying. Applying and rolling back require an exact database-name confirmation:

```sh
npm run tasks:migrate -- --mode=apply --confirm-db=pulsework_workforce
npm run tasks:migrate -- --mode=rollback --confirm-db=pulsework_workforce
```

The script refuses to apply or roll back if the confirmed name differs from the database name in `MONGODB_URI`. It never drops a database. Keep a separate backup before applying schema migrations.

## Promote an administrator

After registering the first account, promote it from this directory:

```sh
npm run user:set-role -- admin@example.com admin
```
