# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Run with the backend

1. Install frontend dependencies with `npm install`.
2. Start MongoDB and the backend using the instructions in [`PulseWork-Ai-Backend/README.md`](../PulseWork-Ai-Backend/README.md).
3. Start this app with `npm run dev` (Vite defaults to `http://localhost:5173`).

The frontend calls `http://localhost:5000/api` by default. To use another backend, set `VITE_API_URL` to its API base URL, including `/api`, then restart Vite. The backend's `CORS_ORIGINS` must include the frontend origin.

Registration and login use the backend auth routes. Authenticated task, employee, admin, and file requests include the returned JWT, which is stored in browser local storage.
