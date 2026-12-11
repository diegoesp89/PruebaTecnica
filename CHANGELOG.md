# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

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
