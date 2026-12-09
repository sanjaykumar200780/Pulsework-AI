# Workfold frontend

Responsive React/Vite workspace for the PulseWork API. The UI follows the supplied Stitch Workfold design system: warm paper surfaces, forest-green controls, and a small coral accent. It does not expose Cloudinary or AI credentials.

## Run locally

1. Use Node.js 22 or newer and run `npm install`.
2. Copy `.env.example` to `.env` and set `VITE_API_URL` if the API is not at `http://localhost:5000/api`.
3. Run `npm run dev`, then open the Vite URL (normally `http://localhost:5173`).
4. Run `npm run lint` and `npm run build` to validate the frontend.

Browser requests include credentials and send `x-csrf-token` when a readable `csrfToken` cookie is present. Authentication uses the backend's HTTP-only `token` cookie; the frontend never stores JWTs in browser storage.

## Supported API routes

The client uses only the backend's documented routes:

| Method | Route | Frontend feature |
|---|---|---|
| POST | `/auth/register`, `/auth/login` | Account creation and sign-in |
| GET | `/auth/me` | Restore the current session |
| POST | `/auth/logout` | Sign out |
| GET | `/tasks` | List tasks visible to the signed-in user |
| POST | `/tasks` | Admin-only task creation |
| GET | `/tasks/stats` | Dashboard counts |
| PATCH, DELETE | `/tasks/:id` | Edit, status update, and delete |
| GET | `/teams` | List visible teams |
| GET | `/teams/available-users?teamId=:id` | Admin team-member picker |
| POST | `/teams` | Admin create team |
| PATCH, DELETE | `/teams/:id` | Admin manage team |
| GET | `/employees` | Employee directory and task assignment options |
| POST, PATCH, DELETE | `/employees`, `/employees/:id` | Admin employee profile management |
| GET | `/admin/users` | Admin user list |
| PATCH | `/admin/users/:id/role` | Set a login role to `user` or `admin` |
| POST | `/ai/task-description` | Generate a task-description draft |
| POST | `/ai/project-plan` | Generate a project-plan draft |
| GET, POST | `/uploads` | List and upload files |
| GET | `/uploads/:id/download` | Authenticated download proxy |
| DELETE | `/uploads/:id` | Delete an upload |
| GET | `/notifications` | List current user's notifications |
| PATCH | `/notifications/:id/read` | Mark a notification read |

Task fields and enum values match the backend validators. Statuses are `Pending`, `In Progress`, and `Completed`.
Team membership is managed by admins; active login accounts are linked to employee profiles when added. Only admins can create tasks or assign/reassign employees, enforced by the backend. Non-admin users can still review visible tasks and make permitted status updates. AI-generated plans remain drafts; only admins can save them as tasks.

## Integration notes

- File contents are stored through Cloudinary. Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in the backend's local `.env` before uploading; never put these credentials in frontend configuration.
- AI planning uses the backend's optional Gemini integration. Generated plans remain drafts until a user explicitly saves tasks.
- Employee profiles are separate from login accounts and their `user`/`admin` roles.
