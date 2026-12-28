import { reactRouter } from "@react-router/dev/vite";
import { defineConfig } from "vitest/config";
import { loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  // Loaders read the TMDB token from process.env; nothing reaches the browser.
  Object.assign(process.env, loadEnv(mode, process.cwd(), "TMDB_"));
  return {
    plugins: process.env.VITEST ? [] : [reactRouter()],
    test: {
      environment: "jsdom",
      setupFiles: "./app/test/setup.ts",
      unstubEnvs: true,
    },
  };
});
