import type { Config } from "@react-router/dev/config";
import { loadEnv } from "vite";
import { getCatalog } from "./app/data/catalog";
import { mounted, showPath } from "./app/designs/config";

// Fully static: every page is rendered at build time and served by Netlify's CDN.
export default {
  ssr: false,
  async prerender({ getStaticPaths }) {
    Object.assign(
      process.env,
      loadEnv("production", process.cwd(), ["TMDB_", "API_KEY"]),
    );
    const { shows } = await getCatalog();
    return [
      ...getStaticPaths(),
      ...mounted.flatMap((d) => shows.map((s) => showPath(d, s.id))),
    ];
  },
} satisfies Config;
