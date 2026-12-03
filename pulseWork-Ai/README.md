# Workfold frontend

Responsive React/Vite workspace for the PulseWork API. The UI follows the supplied Stitch Workfold design system: warm paper surfaces, forest-green controls, and a small coral accent. It does not expose Cloudinary or AI credentials.

## Run locally

1. Use Node.js 22 or newer and run `npm install`.
2. Copy `.env.example` to `.env` and set `VITE_API_URL` if the API is not at `http://localhost:5000/api`.
3. Run `npm run dev`, then open the Vite URL (normally `http://localhost:5173`).
4. Run `npm run lint` and `npm run build` to validate the frontend.

Browser requests include credentials and send `x-csrf-token` when a readable `csrfToken` cookie is present. The API described in `PulseWork-Ai-Backend/README.md` currently uses a bearer token in its login/register JSON response instead. The frontend keeps that bearer token in memory only; it is never written to localStorage or sessionStorage.

## Supported API routes

The client uses only the backend's documented routes:

| Method | Route | Frontend feature |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Account creation and sign-in |
| GET | `/auth/me` | Attempt session restoration |
| GET, POST | `/tasks` | List and create tasks |
| GET | `/tasks/stats` | Dashboard counts |
| PATCH, DELETE | `/tasks/:id` | Edit, status update, and delete |
| GET | `/employees` | Employee directory and task assignment options |
| POST, PATCH, DELETE | `/employees`, `/employees/:id` | Admin employee profile management |
| GET | `/admin/users` | Admin user list |
| PATCH | `/admin/users/:id/role` | Set a login role to `user` or `admin` |
| GET, POST | `/uploads` | List and upload files |
| GET | `/uploads/:id/download` | Authenticated download proxy |
| DELETE | `/uploads/:id` | Delete an upload |

Task fields and enum values match the backend validators (`title`, `description`, `assignedTo`, `priority`, `status`, and `dueDate`). Statuses are `To Do`, `In Progress`, and `Done`.

## Known backend/API gaps

- The documented backend returns a bearer JWT in JSON, has no logout route, and does not issue the `token`/`csrfToken` cookies requested by the frontend requirements. The UI keeps the bearer token in memory and attempts `GET /auth/me` at startup, but a page reload cannot restore the session until the backend supports secure cookie authentication. Signing out clears the in-memory token.
- There are no AI or notification routes in the documented API. The planner explains that generation is unavailable, and the dashboard labels notifications unavailable; the frontend does not guess endpoint names or fabricate generated content.
- Employee routes only support name, email, department, and title. They do not expose active state or linked user accounts. The employee editor reflects this, and task assignment uses the employee ID accepted by the current task schema.
- The backend currently permits employee deletion and does not document a history-aware deactivation flow. The UI warns before deletion rather than presenting it as deactivation.

The frontend does not confirm MongoDB, Cloudinary, or Gemini connectivity; those integrations must be validated against locally configured backend services.
