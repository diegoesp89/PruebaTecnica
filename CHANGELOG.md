# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-11

### Added
- Frontend Dockerfile: nginx serves the build and proxies `/api` to the API.
- `web` service in Docker Compose: the whole stack starts with `npm run docker:up`, with the app on http://localhost:8080.

## [0.3.3] - 2026-12-11

### Added
- Frontend unit tests with Vitest and Testing Library for the posts slice, the API calls and the app.

### Changed
- `npm test` at the root runs the backend and frontend tests.

## [0.3.1] - 2026-12-11

### Changed
- Frontend organized by feature: the store in `app/`, the HTTP client in `api/` and the posts code (types, API calls, slice and components) in `features/posts/`.

## [0.3.0] - 2026-12-11

### Added
- Post form, name filter with a "Buscar" button and posts list with a delete button, connected to the API.
- The posts list is fetched only once per page load.
- Basic stylesheet for the layout.

## [0.2.3] - 2026-12-11

### Added
- API client for posts in the frontend.
- Redux store with a posts slice: fetch, create, delete and the local filter.

## [0.2.2] - 2026-12-11

### Added
- Frontend boilerplate in `frontend/`: React + Vite + TypeScript.
- Vite dev server proxy from `/api` to the API on `127.0.0.1:3001`.

### Changed
- `npm run setup` also installs the frontend.

## [0.2.1] - 2026-12-11

### Added
- `README.md`: requirements, development environment, development plan, how it was built, setup, environment variables, API, backend structure, tests, code quality hook, technical decisions, problems found and versioning.
- Bruno collection in `bruno/` with the `local` environment: list, create, create without name (400), delete, and delete the same post again (404), each with a test.

## [0.2.0] - 2026-12-11

### Added
- Backend `Dockerfile` and `.dockerignore`.
- `api` service in Docker Compose: the API and the database start together with `npm run docker:up`.

## [0.1.3] - 2026-12-11

### Changed
- Backend organized by feature: DTOs in `posts/dto`, entities in `posts/entities` and middleware in `common/middleware`.

## [0.1.2] - 2026-12-11

### Added
- Unit tests (Vitest) for PostsService, PostsController and the HTTP logger.

## [0.1.0] - 2026-12-11

### Added
- `GET /api/posts` returns all posts.
- `POST /api/posts` creates a post and returns it.
- `DELETE /api/posts/:id` deletes a post and returns it (`404` if it does not exist).
- Body validation: `name` is required (max 255 characters), `description` is optional.

## [0.0.3] - 2026-12-11

### Added
- HTTP logger middleware: logs method, URL, status and duration of every request.

## [0.0.2] - 2026-12-11

### Added
- NestJS project with a TypeORM connection to PostgreSQL.
- Global `/api` prefix, CORS and request validation.

## [0.0.1] - 2026-12-11

### Added
- Monorepo root with npm scripts for the database, the API, the web app and Docker.
- Docker Compose with PostgreSQL, the `posts` table and base dataset.
- Pre-commit hook (Husky) that runs ESLint and Prettier on the staged files (lint-staged) and then an AI code review with Claude; it aborts the commit on lint errors or blocking issues.

## [0.0.0]

### Added

- Initial project setup
