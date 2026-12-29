import type { Show } from "./types";

const API = "https://api.themoviedb.org/3";
const REGION = "FR";
const SHOW_COUNT = 20;

/** The parts of TMDB's /tv/{id} response that we use. */
export type TmdbShow = {
  id: number;
  name: string;
  overview: string;
  vote_average: number;
  first_air_date: string;
  last_air_date: string | null;
  in_production: boolean;
  number_of_seasons: number;
  genres: { name: string }[];
  poster_path: string | null;
  backdrop_path: string | null;
  credits: {
    cast: { name: string; character: string }[];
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
    cast: d.credits.cast.slice(0, 10).map((c) => ({
      name: c.name,
      role: c.character,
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
  token: string,
): Promise<T> {
  const url = new URL(API + path);
  url.search = new URLSearchParams({
    language: "en-US",
    ...params,
  }).toString();
  const res = await fetch(url, {
    headers: { authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error(`TMDB ${path} answered ${res.status}`);
  return res.json() as Promise<T>;
}

export async function fetchPopularShows(token: string): Promise<Show[]> {
  // Node would quote a malformed header, and so the token, in the build log.
  if (!/^[\w.-]+$/.test(token))
    throw new Error("TMDB_READ_ACCESS_TOKEN is malformed");

  // A page holds 20 shows. The second one replaces those without a poster.
  const pages = await Promise.all(
    ["1", "2"].map((page) =>
      get<{ results: { id: number; poster_path: string | null }[] }>(
        "/discover/tv",
        {
          sort_by: "popularity.desc",
          "vote_count.gte": "500",
          "first_air_date.gte": "2006-01-01",
          page,
        },
        token,
      ),
    ),
  );
  // A show can move from one page to the next between the two requests.
  const ids = new Set(
    pages
      .flatMap((p) => p.results)
      .filter((r) => r.poster_path)
      .map((r) => r.id),
  );
  const popular = [...ids].slice(0, SHOW_COUNT);
  // Fail the build, so that the last good version of the site stays online.
  if (popular.length < SHOW_COUNT)
    throw new Error(
      `TMDB returned only ${popular.length} of ${SHOW_COUNT} shows`,
    );

  return Promise.all(
    popular.map(async (id) =>
      toShow(
        await get<TmdbShow>(
          `/tv/${id}`,
          { append_to_response: "credits,videos,watch/providers" },
          token,
        ),
      ),
    ),
  );
}
