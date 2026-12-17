# Study Tracker

Containerised full-stack study tracker built with Express 5, Mongoose, React (Vite + React Router), nginx, and MongoDB.

## Run with Docker Compose

1. `cp .env.example .env` and configure `.env` values (`PORT`, `NODE_ENV`, `MONGO_INITDB_ROOT_USERNAME`, `MONGO_INITDB_ROOT_PASSWORD`, `MONGO_DB_NAME`, `MONGODB_URI`, `HTTP_PORT`).
2. `docker compose up -d --build`
3. `docker compose exec api node seed.js` (idempotent seed)
4. Open `http://localhost:8080`.

## Run Without Docker (Dev)

- Server (`server/`): `npm install`, `cp .env.example .env`, then `npm run dev` (uses Node `--env-file=.env` rather than adding an extra `dotenv` dependency so dev stays lightweight while Compose injects env vars into containers without baking `.env` into images).
- Client (`client/`): `npm install`, then `npm run dev` (proxies `/api` to `http://localhost:3000`).

## File Organization & Testing

- `server/config.js`: single `process.env` reader.
- `server/models/`: `toJSON.js`, `Course.js`, `Task.js`.
- `server/routes/`: `courses.js`, `tasks.js`.
- `server/middleware/`: `HttpError.js`, `notFound.js`, `errorHandler.js`.
- `server/`: `app.js`, `server.js`, `seed.js`, `Dockerfile`.
- `client/`: `src/api/*`, `src/pages/*`, `src/components/CourseManager.jsx`, `nginx.conf`, `Dockerfile`.
- Verified `docker compose ps` (only `nginx` publishes port `8080`), error JSON shape (`400`/`404`/`409`/`500`), task filters & pagination, volume persistence across `docker compose down`/`up -d`, `/courses/:id` refresh via `try_files`, `502` when stopping `api`, and MongoDB auth.
