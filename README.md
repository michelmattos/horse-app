# Horse App

A full-stack React Router (SSR) application for browsing, viewing, adding, editing, and comparing horses against the `firstaml/horse-test` REST API. Built with TypeScript, Tailwind CSS, Zod, and Conform.

See [ASSUMPTIONS.md](./ASSUMPTIONS.md) for brief assumptions, technical trade-offs, known limitations, and instances where AI-generated solutions were overridden, and [transcripts/](./transcripts/README.md) (open `transcripts/index.html` locally in a browser) for self-contained HTML transcripts of all AI coding sessions.

## Implemented Features

- Paginated horse list (up to 10 per page)
- Horse detail view with `-` fallbacks for missing fields and weight-based classification (`horse` at 400 kg or more, `pony` below)
- Add and edit horse forms with shared client/server Zod validation
- Side-by-side comparison of two horses with herd-scaled stat bars

## Getting Started

### Prerequisites

- [Bun](https://bun.sh/)
- Docker (Podman users can install `podman-docker` to provide the `docker` command)

### Installation & Local Development

```bash
bun install
cp .env.example .env
bun run dev
```

`bun run dev` starts the backend API container (`compose.yaml`) and the Vite dev server with HMR. The application will be available at `http://localhost:5173`.

### Running the Full Production Stack

To build and run the containerized frontend together with the backend API:

```bash
docker compose --profile prod up --build
```

The production stack listens on `http://localhost:3000`.

### Backend API & Configuration

The backend API (`firstaml/horse-test`) runs in a container defined in `compose.yaml` on `http://localhost:3016`. On Apple Silicon Macs, switch the image tag in `compose.yaml` from `:latest` to `:arm64` if needed.

Server code reads `API_URL` through `app/shared/utils/env.server.ts`, which fails fast when missing. Locally it is loaded from `.env` via `vite.config.ts`; in production (`bun run start`, Docker) set it in the environment.

```bash
bun run api:up    # start the API container and wait until it is healthy
bun run api:down  # stop it
```

## Testing & Checks

```bash
bun run test:run    # unit and route tests (Vitest)
bun run test:e2e    # end-to-end tests across Chromium, Firefox, and WebKit (Playwright)
bun run typecheck   # React Router typegen + TypeScript check
bun run lint        # lint + feature-boundary architecture checks (oxlint)
bun run fmt:check   # formatting check (oxfmt)
bun run build       # production build
```

On a fresh machine, install Playwright browsers once before running E2E tests (`bunx playwright install`). `bun run test:e2e` starts and stops both the app server and API container automatically.

## Project Structure

The app uses a feature-based architecture:

```
app/
├── features/
│   └── [feature-name]/
│       ├── [page-name].route.tsx             # route module (loader, action, component)
│       ├── [page-name].e2e.ts                # Playwright test for that page
│       ├── [page-name].route.test.{ts,tsx}   # unit tests for route behaviour E2E can't
│       │                                     # trigger (e.g. backend failures)
│       ├── ui/[component]/                   # components (+ unit tests) used only by this feature
│       ├── services/[service]/               # APIs used by this feature's loaders/actions
│       └── utils/                            # other helpers used only by this feature
├── shared/{ui,services,utils}/               # code reused by 2+ features and app-wide code
│                                             # (e.g. utils/env.server.ts)
├── routes.ts                                 # maps URLs to `*.route.tsx` modules
├── root.tsx
└── app.css
```

A feature may only import from itself, `app/shared`, and packages. `app/shared` may only import from `app/shared` and packages. Use relative imports inside a feature and move code needed by a second feature into `app/shared`.

`bun run lint` enforces these import boundaries, and that `app/features` holds only feature folders, via the `architecture/feature-boundaries` rule (`lint/architecture-plugin.js`). Naming and folder conventions (`*.route.tsx`, `*.e2e.ts`, `ui`/`services`/`utils`) and registering routes in `app/routes.ts` are not checked automatically.
