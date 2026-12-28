import { reactRouter } from "@react-router/dev/vite";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  // Loaders read the TMDB credentials from process.env; nothing reaches the browser.
  Object.assign(
    process.env,
    loadEnv(mode, process.cwd(), ["TMDB_", "API_KEY"]),
  );
  return { plugins: process.env.VITEST ? [] : [reactRouter()] };
});
