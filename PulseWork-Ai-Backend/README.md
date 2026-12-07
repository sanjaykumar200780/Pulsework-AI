# PulseWork workforce API

Express 5 and MongoDB API for users, employee profiles, teams, tasks, private uploads, AI drafts, and in-app notifications. Node.js 22 or newer is required.

## Local setup

1. Run `npm install` in this directory.
2. Copy `.env.example` to `.env`; keep the local file private.
3. Set a random `JWT_SECRET` of at least 32 characters. The API refuses to start without it.
4. Start MongoDB locally or provide `MONGODB_URI`. The default is `mongodb://127.0.0.1:27017/pulsework_workforce`.
5. Configure `CORS_ORIGINS` with the exact frontend origins, then run `npm run dev`.

The API listens on port 5000 by default. MongoDB database names are never printed alongside connection credentials. `CLOUDINARY_*` and `GEMINI_API_KEY` are optional until their features are used.

## Authentication and request security

- Register and login with `/api/auth/register` and `/api/auth/login`. Public registration always creates a `user`; only the `user` and `admin` roles exist.
- Login and registration return a signed HS256 JWT in the JSON `token` field; it expires after 15 minutes and contains the account role. Send it as `Authorization: Bearer <token>` on authenticated requests. Roles always come from the account record, not from login input.
- Logout stores only a SHA-256 hash of the current token in MongoDB until its expiration. A TTL index automatically removes expired revocation records; startup ensures the required indexes exist. Reusing a revoked token returns `401`.
- Bearer-token requests do not need CSRF protection because browsers do not attach the Authorization header automatically. Login and registration also do not require CSRF. Other legacy cookie-authenticated requests must send the readable `csrfToken` cookie value as `x-csrf-token` on state-changing requests.
- On logout, the current bearer token is revoked server-side; legacy token cookies are also cleared.
- Passwords use bcrypt cost `BCRYPT_COST` (default 12, minimum 10), and inputs over 72 UTF-8 bytes are rejected.
- Login/register are rate-limited. Protected requests reload the active account and its current role from MongoDB.
- CORS allows only `CORS_ORIGINS`, with credentials enabled. Development defaults include `http://localhost:5173` and `http://127.0.0.1:5173`.

## Routes

| Method | Route | Access |
|---|---|---|
| GET | `/api/health` | Public |
| GET | `/api/auth/csrf` | Public |
| POST | `/api/auth/register`, `/api/auth/login` | Public, rate limited |
| GET | `/api/auth/me` | Authenticated |
| POST | `/api/auth/logout` | Authenticated |
| GET, POST | `/api/tasks` | Authenticated; users see scoped tasks |
| GET | `/api/tasks/stats` | Authenticated; scoped counts |
| PATCH, DELETE | `/api/tasks/:id` | Owner, assignee status updates, or admin |
| GET | `/api/employees` | Authenticated |
| POST, PATCH, DELETE | `/api/employees`, `/api/employees/:id` | Admin |
| GET | `/api/teams` | Authenticated team members |
| POST, PATCH, DELETE | `/api/teams`, `/api/teams/:id` | Admin |
| GET | `/api/admin/users` | Admin |
| PATCH | `/api/admin/users/:id` | Admin; update role/status |
| GET, POST | `/api/uploads` | Authenticated, owner-scoped |
| GET, DELETE | `/api/uploads/:id/download`, `/api/uploads/:id` | File owner |
| POST | `/api/ai/task-description` | Authenticated |
| POST | `/api/ai/project-plan` | Authenticated; JSON or multipart `file` PDF |
| GET | `/api/notifications` | Authenticated, user-scoped |
| PATCH | `/api/notifications/:id/read` | Notification owner |

Task statuses are `Pending`, `In Progress`, and `Completed`. Teams reference employee profiles; tasks reference creator, assigned employee, and team. Deleting an employee with task history returns 409; use `PATCH /api/employees/:id` with `{"active":false}` instead.

Uploads accept PDF, JPEG, PNG, GIF, or WebP only, validate the file signature, and default to a 10 MB limit. Cloudinary URLs and identifiers are not returned; downloads are proxied through authenticated endpoints.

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
| `GEMINI_MODEL` | Gemini model name | `gemini-2.5-flash` |
| `UPLOAD_MAX_BYTES` | Upload limit | `10485760` |

Never put Cloudinary or Gemini credentials in frontend variables or source control. `.env` is ignored.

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
