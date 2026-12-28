import type { Config } from "@react-router/dev/config";
import { loadEnv } from "vite";
import { getShows } from "./app/data/catalog";
import { showPath } from "./app/shared/paths";

// Fully static: every page is rendered at build time and served by Netlify's CDN.
export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    Object.assign(
      process.env,
      loadEnv("production", process.cwd(), ["TMDB_", "API_KEY"]),
    );
    const shows = await getShows();
    return [...getStaticPaths(), ...shows.map((s) => showPath(s.id))];
  },
} satisfies Config;
