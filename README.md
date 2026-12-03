# PulseWork AI

Full-stack task and team management app. The frontend and backend are kept in sibling folders:

- [`pulseWork-Ai/`](./pulseWork-Ai/) — React and Vite frontend.
- [`PulseWork-Ai-Backend/`](./PulseWork-Ai-Backend/) — Express API, MongoDB, and Cloudinary uploads.

See each folder's README for details.

## Run locally

1. In `PulseWork-Ai-Backend`, install dependencies with `npm install`.
2. Copy `PulseWork-Ai-Backend/.env.example` to `PulseWork-Ai-Backend/.env`, then set your MongoDB URI, a random JWT secret of at least 32 characters, and any Cloudinary credentials you need. Keep `.env` private.
3. Start the API with `npm run dev` from `PulseWork-Ai-Backend`.
4. In a separate terminal, install frontend dependencies with `npm install` in `pulseWork-Ai`, then run `npm run dev`.

The frontend defaults to `http://localhost:5000/api`; the backend allows the Vite origin at `http://localhost:5173` by default.
