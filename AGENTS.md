# AGENTS.md

## Commands

- Install: `npm install` (npm lockfile is committed).
- Dev server: `npm run dev` (`node --watch src/index.js`).
- Lint/format: `npm run lint`, `npm run format:check`, `npm run format`.
- Database: `npm run db:generate`, `npm run db:migrate`, `npm run db:studio`.
- No test, build, typecheck, or production start script is configured. ESLint defines `tests/**` globals, but no tests exist.
- `eslint-config-prettier` and `eslint-plugin-prettier` are installed but not wired into `eslint.config.js`; lint and format are separate commands.

## Entrypoint and architecture

- Runtime flow is `src/index.js` -> `src/server.js` -> `src/app.js`; `package.json` `main` points to `src/index.js`. Root `index.js` is an unrelated, unformatted Express stub; edit files under `src/`.
- ESM app using package-import aliases (`#config/*`, `#controllers/*`, `#middlewares/*`, `#models/*`, `#routes/*`, `#services/*`, `#utils/*`, `#validations/*`); always include the `.js` extension.
- Request flow is routes -> controllers -> services. Zod schemas live in `src/validations`, the Drizzle table in `src/models`, middleware in `src/middlewares`, and helpers in `src/utils`.
- Auth routes mount at `/api/auth` and implement `POST /sign-up`, `POST /sign-in`, and `POST /sign-out`. Sign-out only clears the stateless JWT cookie; it does not revoke the token.
- `signUpSchema` accepts a public `role` (`user` or `admin`) and signup persists it. Existing email returns `409` via an error with `status = 409`.
- Async controllers forward unexpected errors to `next(e)`. `src/middlewares/error.middleware.js`, registered after the routes, returns JSON `{ error }` responses, logs them, masks `5xx` messages, and converts malformed JSON to `400`. Validation handlers include a `details` field.
- Cookie lifetime is 15 minutes while JWTs expire after 1 day. JWTs fall back to a hard-coded secret when `JWT_SECRET` is unset.

## Configuration and data

- `src/config/database.js` uses Neon Postgres through `drizzle-orm/neon-http`. Importing `src/app.js` loads the auth chain and database module, so `DATABASE_URL` must be set even to boot for health checks. There is no local Postgres setup.
- Copy `.env.example` to `.env` and set `DATABASE_URL` plus `JWT_SECRET`. `.env.example` currently omits `JWT_SECRET`.
- `dotenv/config` is loaded by `src/index.js`, `src/config/database.js`, and `drizzle.config.js`; standalone scripts need their own environment loading.
- Drizzle scans `src/models/*.js`; generated migrations go to `drizzle/`, which is gitignored.
- Winston writes to `logs/` and adds console output only when `NODE_ENV !== 'production'`.

## Formatting and lint gotchas

- ESLint enforces 2-space indentation, single quotes, semicolons, Unix LF line endings, and `preserve-caught-error` (`throw new Error(..., { cause: e })`).
- Untouched files (`drizzle.config.js`, root `index.js`, `src/config/**`, `src/models/**`, `src/utils/**`, and `src/validations/**`) still fail the configured lint/format checks. Do not run repo-wide `npm run format` or `npm run lint:fix` for unrelated work; format/lint only changed files with `npx prettier --write <files>` and `npx eslint <files>`.
- Files are edited on Windows, but both ESLint and Prettier require LF; avoid introducing CRLF.
