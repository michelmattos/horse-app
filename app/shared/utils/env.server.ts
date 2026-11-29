// Server-only environment configuration. Locally the values come from `.env`
// (see `.env.example`, loaded by vite.config.ts); in production they come from
// the real environment. Never import this from browser code.

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env or set it in the environment.`,
    );
  }
  return value;
}

export const env = {
  /** Base URL of the backend API (firstaml/horse-test). */
  API_URL: required("API_URL"),
};
