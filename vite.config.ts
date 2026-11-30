import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  // Vite only exposes VITE_* variables to app code via import.meta.env. Load
  // every `.env` variable into process.env for server code (loaders/actions).
  // Variables already set in the environment take precedence.
  Object.assign(process.env, loadEnv(mode, process.cwd(), ""));

  return {
    plugins: [tailwindcss(), reactRouter()],
    resolve: {
      tsconfigPaths: true,
    },
    // Route modules load lazily, so Vite only discovers their client deps on
    // first visit and then reloads the page mid-navigation. Pre-bundle them.
    optimizeDeps: {
      include: ["@conform-to/react", "@conform-to/zod/v4", "zod"],
    },
  };
});
