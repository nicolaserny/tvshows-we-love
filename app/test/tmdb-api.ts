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

/** A small TMDB: twenty popular shows, the first of them without a poster. */
export const server = setupServer(
  http.get(
    `${API}/discover/tv`,
    ({ request }) =>
      unauthorized(request) ??
      HttpResponse.json({
        results: Array.from({ length: 20 }, (_, id) => ({
          id,
          poster_path: id === 0 ? null : "/p.jpg",
        })),
      }),
  ),
  http.get(
    `${API}/tv/:id`,
    ({ request, params }) =>
      unauthorized(request) ??
      HttpResponse.json(
        tmdbShow({ id: Number(params.id), name: `Show ${params.id}` }),
      ),
  ),
);
