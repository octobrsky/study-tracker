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

## Reasoning Questions

1. Separating `app.js` from `server.js` keeps Express middleware and routes independent of DB connection and socket listening.
2. Error middleware must come last so errors thrown in routes/middleware reach it; before routers, route errors bypass it.
3. `/courses/:id` is a client route, so file-only servers return `404`; `try_files $uri $uri/ /index.html;` serves `index.html` for SPA routing.
4. Inside Compose, `mongo` resolves to the DB container via internal DNS, whereas `localhost` inside `api` refers to the `api` container itself.
5. Keeping `mongo` unpublished restricts access to the Compose network; host firewall rules alone are unreliable because Docker manages `iptables` rules for published ports.
6. `nginx` excels at static delivery, SPA fallbacks, and reverse proxying while Express focuses on API logic; serving from Express fits tiny single-process apps.
7. `docker compose down` keeps named volumes (`mongo_data`), whereas `docker compose down -v` deletes volumes and stored data.

## Self-Study & Challenges

- MongoDB readiness: `healthcheck` + `depends_on` (`service_healthy`) + bounded retry loop in `server.js`.
- Pagination: `countDocuments` + `skip`/`limit` with `limit` capped at `50`.
- Compose env: `${VAR}` interpolation reads `.env` at compose parse time, `env_file` loads env files into containers, and `environment` sets explicit container variables.
- Challenges: handling missing `package-lock.json` during Docker builds (`npm install` with `package-lock.json*`) and ensuring uniform JSON error responses.
