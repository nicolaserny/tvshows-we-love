import type { Show } from "./types";

const API = "https://api.themoviedb.org/3";
const REGION = "FR";
export const SHOW_COUNT = 12;

export type Credentials = { token?: string; apiKey?: string };

/** The parts of TMDB's /tv/{id} response that we use. */
export type TmdbShow = {
  id: number;
  name: string;
  tagline: string;
  overview: string;
  vote_average: number;
  first_air_date: string;
  last_air_date: string | null;
  in_production: boolean;
  number_of_seasons: number;
  genres: { name: string }[];
  networks: { name: string }[];
  poster_path: string | null;
  backdrop_path: string | null;
  credits: {
    cast: { name: string; character: string; profile_path: string | null }[];
  };
  videos: { results: { site: string; type: string; key: string }[] };
  "watch/providers": {
    results: Record<string, { flatrate?: { provider_name: string }[] }>;
  };
};

/** TMDB lists every plan and reseller of a service; keep each service once. */
const services = (d: TmdbShow) => [
  ...new Set(
    (d["watch/providers"].results[REGION]?.flatrate ?? []).map((p) =>
      p.provider_name
        .replace(
          / (Amazon Channel|Apple TV Channel|Premium|(Standard )?with Ads)$/i,
          "",
        )
        .replace(/ Plus$/, "+"),
    ),
  ),
];

export function toShow(d: TmdbShow): Show {
  const youtube = d.videos.results.filter((v) => v.site === "YouTube");
  const trailer =
    youtube.find((v) => v.type === "Trailer") ??
    youtube.find((v) => v.type === "Teaser");
  return {
    id: d.id,
    name: d.name,
    tagline: d.tagline,
    overview: d.overview,
    score: Math.round(d.vote_average * 10),
    firstYear: Number(d.first_air_date.slice(0, 4)),
    lastYear:
      d.in_production || !d.last_air_date
        ? null
        : Number(d.last_air_date.slice(0, 4)),
    seasons: d.number_of_seasons,
    // TMDB joins some genres: "Sci-Fi & Fantasy"
    genres: d.genres.flatMap((g) => g.name.split(" & ")),
    network: d.networks[0]?.name ?? null,
    cast: d.credits.cast.slice(0, 10).map((c) => ({
      name: c.name,
      role: c.character,
      photo: c.profile_path,
    })),
    trailer: trailer?.key ?? null,
    poster: d.poster_path,
    backdrop: d.backdrop_path,
    watchOn: services(d),
  };
}

async function get<T>(
  path: string,
  params: Record<string, string>,
  { token, apiKey }: Credentials,
): Promise<T> {
  const url = new URL(API + path);
  url.search = new URLSearchParams({
    language: "en-US",
    ...params,
    ...(!token && apiKey && { api_key: apiKey }),
  }).toString();
  const res = await fetch(url, {
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
  // Never log the URL: it can hold the API key.
  if (!res.ok) throw new Error(`TMDB ${path} answered ${res.status}`);
  return res.json() as Promise<T>;
}

export async function fetchPopularShows(auth: Credentials): Promise<Show[]> {
  const { results } = await get<{
    results: { id: number; poster_path: string | null }[];
  }>(
    "/discover/tv",
    {
      sort_by: "popularity.desc",
      "vote_count.gte": "500",
      "first_air_date.gte": "2006-01-01",
    },
    auth,
  );
  return Promise.all(
    results
      .filter((r) => r.poster_path)
      .slice(0, SHOW_COUNT)
      .map(async ({ id }) =>
        toShow(
          await get<TmdbShow>(
            `/tv/${id}`,
            { append_to_response: "credits,videos,watch/providers" },
            auth,
          ),
        ),
      ),
  );
}
