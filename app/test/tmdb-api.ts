import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import type { TmdbShow } from "../data/tmdb";

const API = "https://api.themoviedb.org/3";
export const TOKEN = "test-token";

export const tmdbShow = (overrides: Partial<TmdbShow> = {}): TmdbShow => ({
  id: 1,
  name: "Test show",
  overview: "About tests.",
  vote_average: 8.46,
  first_air_date: "2019-04-01",
  last_air_date: "2023-05-01",
  in_production: false,
  number_of_seasons: 3,
  genres: [{ name: "Sci-Fi & Fantasy" }, { name: "Drama" }],
  poster_path: "/p.jpg",
  backdrop_path: "/b.jpg",
  credits: { cast: [{ name: "Ada", character: "Herself" }] },
  videos: {
    results: [
      { site: "Vimeo", type: "Trailer", key: "vimeo" },
      { site: "YouTube", type: "Teaser", key: "teaser" },
      { site: "YouTube", type: "Trailer", key: "trailer" },
    ],
  },
  "watch/providers": {
    results: {
      US: { flatrate: [{ provider_name: "Hulu" }] },
      FR: { flatrate: [{ provider_name: "Canal+" }] },
    },
  },
  ...overrides,
});

const unauthorized = (request: Request) =>
  request.headers.get("authorization") === `Bearer ${TOKEN}`
    ? undefined
    : HttpResponse.json({ status_code: 7 }, { status: 401 });

/** A small TMDB: pages of twenty popular shows, the very first without a poster. */
export const server = setupServer(
  http.get(`${API}/discover/tv`, ({ request }) => {
    const query = new URL(request.url).searchParams;
    const popular =
      query.get("sort_by") === "popularity.desc" &&
      query.get("vote_count.gte") === "500" &&
      query.get("first_air_date.gte") === "2006-01-01";
    return (
      unauthorized(request) ??
      HttpResponse.json({
        results: Array.from({ length: popular ? 20 : 0 }, (_, i) => ({
          // The last show of a page comes back as the first of the next one.
          id: i + 19 * (Number(query.get("page")) - 1),
          poster_path: i === 0 && query.get("page") === "1" ? null : "/p.jpg",
        })),
      })
    );
  }),
  http.get(`${API}/tv/:id`, ({ request, params }) => {
    const show: Partial<TmdbShow> = tmdbShow({
      id: Number(params.id),
      name: `Show ${params.id}`,
    });
    // Like TMDB, send these only when they are asked for.
    const asked = new URL(request.url).searchParams
      .get("append_to_response")
      ?.split(",");
    for (const part of ["credits", "videos", "watch/providers"] as const)
      if (!asked?.includes(part)) delete show[part];
    return unauthorized(request) ?? HttpResponse.json(show);
  }),
);
