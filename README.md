# Welcome to React Router!

A modern, production-ready template for building full-stack React applications using React Router.

[![Open in StackBlitz](https://developer.stackblitz.com/img/open_in_stackblitz.svg)](https://stackblitz.com/github/remix-run/react-router-templates/tree/main/default)

## Features

- 🚀 Server-side rendering
- ⚡️ Hot Module Replacement (HMR)
- 📦 Asset bundling and optimization
- 🔄 Data loading and mutations
- 🔒 TypeScript by default
- 🎉 TailwindCSS for styling
- 📖 [React Router docs](https://reactrouter.com/)

## Getting Started

### Installation

Install the dependencies:

```bash
npm install
```

### Development

Start the development server with HMR (this also starts the backend API container):

```bash
bun run dev
```

### Backend API

The backend API (`firstaml/horse-test`) runs in a container defined in `compose.yaml`
and listens on `http://localhost:3016`. Server code reads its URL from `API_URL`
(see `app/config.server.ts`).

```bash
bun run api:up    # start the API and wait until it is healthy
bun run api:down  # stop it
```

`bun run test:e2e` starts and stops the API automatically. Podman users can install
`podman-docker` to provide the `docker` command.

To run the full production stack (frontend image + API):

```bash
docker compose --profile prod up --build
```

Your application will be available at `http://localhost:5173`.

## Project Structure

The app uses a feature-based architecture:

```
app/
├── features/
│   └── [feature-name]/
│       ├── [page-name].route.tsx   # route module (loader, action, component)
│       ├── [page-name].e2e.ts      # Playwright test for that page
│       ├── ui/[component]/         # components (+ unit tests) used only by this feature
│       ├── services/[service]/     # APIs used by this feature's loaders/actions
│       └── utils/                  # other helpers used only by this feature
├── shared/{ui,services,utils}/     # code reused by 2+ features
├── routes.ts                       # maps URLs to `*.route.tsx` modules
└── root.tsx
```

A feature must never import from another feature, and `app/shared` must never
import from a feature. Use relative imports inside a feature and move code needed
by a second feature into `app/shared`. `bun run lint` enforces this via the
`architecture/feature-boundaries` rule (`lint/architecture-plugin.js`).

## Building for Production

Create a production build:

```bash
npm run build
```

## Deployment

### Docker Deployment

To build and run using Docker:

```bash
docker build -t my-app .

# Run the container
docker run -p 3000:3000 my-app
```

The containerized application can be deployed to any platform that supports Docker, including:

- AWS ECS
- Google Cloud Run
- Azure Container Apps
- Digital Ocean App Platform
- Fly.io
- Railway

### DIY Deployment

If you're familiar with deploying Node applications, the built-in app server is production-ready.

Make sure to deploy the output of `npm run build`

```
├── package.json
├── package-lock.json (or pnpm-lock.yaml, or bun.lockb)
├── build/
│   ├── client/    # Static assets
│   └── server/    # Server-side code
```

## Styling

This template comes with [Tailwind CSS](https://tailwindcss.com/) already configured for a simple default starting experience. You can use whatever CSS framework you prefer.

---

Built with ❤️ using React Router.
