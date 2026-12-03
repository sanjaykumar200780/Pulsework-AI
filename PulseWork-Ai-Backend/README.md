# PulseWork AI backend

Express API with MongoDB/Mongoose, JWT authentication, employee and task management,
admin roles, and Cloudinary-backed file uploads.

## Run locally

1. Run `npm install`.
2. Copy `.env.example` to `.env`.
3. Set `MONGODB_URI`, a random `JWT_SECRET` of at least 32 characters, and the comma-separated `CORS_ORIGINS`.
4. Set the three Cloudinary variables to enable uploads.
5. Run `npm run dev` at `http://localhost:5000`.

The frontend defaults to `http://localhost:5000/api`; set `VITE_API_URL` in the frontend only if the backend URL changes. The example CORS origins include Vite and Create React App local ports. Never commit `.env`; rotate any credentials that have been shared.

Health checks are available at `/api/health` and `/api/health/dependencies`.

## API

Authenticated requests use `Authorization: Bearer <token>`.

| Method | URL | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a standard user account |
| POST | `/api/auth/login` | Public | Sign in and receive a JWT |
| GET | `/api/auth/me` | User | Get the current account |
| GET, POST | `/api/tasks` | User | List or create your tasks |
| GET | `/api/tasks/stats` | User | Dashboard counts |
| PATCH, DELETE | `/api/tasks/:id` | User | Update or remove your task |
| GET | `/api/employees` | User | List team employees |
| POST | `/api/employees` | Admin | Add an employee |
| PATCH, DELETE | `/api/employees/:id` | Admin | Update or remove an employee |
| GET, POST | `/api/uploads` | User | List or upload a file (multipart field `file`, max 10 MB) |
| GET | `/api/uploads/:id/download` | Owner | Download an upload |
| DELETE | `/api/uploads/:id` | Owner | Remove an upload from Cloudinary and MongoDB |
| GET | `/api/admin/users` | Admin | List accounts |
| PATCH | `/api/admin/users/:id/role` | Admin | Set `user` or `admin` role |

Public registration cannot grant administrator access. Promote the initial administrator from the backend folder:

```sh
npm run user:set-role -- admin@example.com admin
```

The final administrator cannot be demoted.

## MongoDB

The app connects to the database named in `MONGODB_URI` (or legacy `MONGO_URI`); if neither is set, local development uses `mongodb://127.0.0.1:27017/pulsework`. MongoDB creates `users`, `employees`, `tasks`, and `files` collections when records are first saved. Normal API calls do not drop or reset data.
