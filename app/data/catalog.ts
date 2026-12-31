import { sampleShows } from "./sample";
import { fetchPopularShows } from "./tmdb";
import type { Show } from "./types";

async function load(): Promise<Show[]> {
  const { TMDB_READ_ACCESS_TOKEN: token, CONTEXT } = process.env;
  if (token) {
    return fetchPopularShows(token);
  }
  // Netlify sets CONTEXT. Fail rather than put sample data on the live site.
  if (CONTEXT === "production") {
    throw new Error("Set TMDB_READ_ACCESS_TOKEN to build the production site");
  }
  return sampleShows;
}

// The config file and the server bundle each get their own copy of this module,
// so the cache is global: all pages of a build must share one list of shows.
const cache = globalThis as { __shows?: Promise<Show[]> };

export const getShows = () =>
  (cache.__shows ??= load().catch((error) => {
    // Let the development server try again on the next page.
    delete cache.__shows;
    throw error;
  }));

export async function getShow(id: string | undefined) {
  const shows = await getShows();
  const rank = shows.findIndex((s) => String(s.id) === id);
  const show = shows[rank];
  if (!show) throw new Response("Not found", { status: 404 });
  return { show, rank, shows };
}
