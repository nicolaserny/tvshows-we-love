import { rm } from "node:fs/promises";
import type { Config } from "@react-router/dev/config";
import { loadEnv } from "vite";
import { getShows } from "./app/data/catalog";
import { showPath } from "./app/shared/paths";

// Fully static: every page is rendered at build time and served by Netlify's CDN.
export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    Object.assign(process.env, loadEnv("production", process.cwd(), "TMDB_"));
    const shows = await getShows();
    return [...getStaticPaths(), ...shows.map((s) => showPath(s.id))];
  },
  // Nothing uses this page, and Netlify would serve it to search engines.
  buildEnd: ({ reactRouterConfig }) =>
    rm(`${reactRouterConfig.buildDirectory}/client/__spa-fallback.html`, {
      force: true,
    }),
} satisfies Config;
