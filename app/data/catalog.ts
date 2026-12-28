import { sampleShows } from "./sample";
import { fetchPopularShows } from "./tmdb";
import type { Catalog } from "./types";

async function load(): Promise<Catalog> {
  const { TMDB_TOKEN: token, API_KEY: apiKey, CONTEXT } = process.env;
  if (token || apiKey) {
    return { shows: await fetchPopularShows({ token, apiKey }), sample: false };
  }
  // Netlify sets CONTEXT. Fail rather than put sample data on the live site.
  if (CONTEXT === "production") {
    throw new Error("Set TMDB_TOKEN (or API_KEY) to build the production site");
  }
  return { shows: sampleShows, sample: true };
}

// The config file and the server bundle each get their own copy of this module,
// so the cache is global: all pages of a build must share one list of shows.
const cache = globalThis as { __catalog?: Promise<Catalog> };

export const getCatalog = () => (cache.__catalog ??= load());

export async function getShow(id: string | undefined) {
  const { shows } = await getCatalog();
  const rank = shows.findIndex((s) => String(s.id) === id);
  const show = shows[rank];
  if (!show) throw new Response("Not found", { status: 404 });
  return { show, rank, shows };
}
