import { http, HttpResponse } from "msw";
import { expect, test } from "vitest";
import { server, tmdbShow, TOKEN } from "../test/tmdb-api";
import { fetchPopularShows, toShow, type TmdbShow } from "./tmdb";

test("maps a TMDB show", () => {
  expect(toShow(tmdbShow())).toMatchObject({
    score: 85,
    firstYear: 2019,
    lastYear: 2023,
    genres: ["Sci-Fi", "Fantasy", "Drama"],
    trailer: "trailer",
    watchOn: ["Canal+"],
  });
});

test("falls back to a teaser, then to nothing", () => {
  const { results } = tmdbShow().videos;
  const trailer = (videos: TmdbShow["videos"]["results"]) =>
    toShow(tmdbShow({ videos: { results: videos } })).trailer;
  expect(trailer(results.slice(0, 2))).toBe("teaser");
  expect(trailer([])).toBeNull();
});

test("lists each streaming service once", () => {
  const flatrate = [
    "Netflix",
    "Netflix Standard with Ads",
    "Amazon Prime Video with Ads",
    "Paramount Plus",
    "Paramount+ Amazon Channel",
    "Paramount Plus Apple TV channel",
    "Paramount Plus Premium",
  ].map((provider_name) => ({ provider_name }));
  const show = tmdbShow({
    "watch/providers": { results: { FR: { flatrate } } },
  });
  expect(toShow(show).watchOn).toEqual([
    "Netflix",
    "Amazon Prime Video",
    "Paramount+",
  ]);
});

test("a running show has no last year, and providers may be missing", () => {
  const show = toShow(
    tmdbShow({ in_production: true, "watch/providers": { results: {} } }),
  );
  expect(show.lastYear).toBeNull();
  expect(show.watchOn).toEqual([]);
});

test("fetches twelve shows with a poster, in popularity order", async () => {
  const shows = await fetchPopularShows(TOKEN);
  expect(shows.map((s) => s.id)).toEqual(
    Array.from({ length: 12 }, (_, i) => i + 1),
  );
});

test("reports a refused token without repeating it", async () => {
  const error = await fetchPopularShows("wrong-token").catch((e: Error) => e);
  expect(String(error)).toBe("Error: TMDB /discover/tv answered 401");
});

test("fails when one show cannot be loaded", async () => {
  server.use(
    http.get("https://api.themoviedb.org/3/tv/5", () => HttpResponse.error()),
  );
  await expect(fetchPopularShows(TOKEN)).rejects.toThrow();
});

test("rejects a malformed token without repeating it", async () => {
  const error = await fetchPopularShows("se\ncret").catch((e: Error) => e);
  expect(String(error)).toBe("Error: TMDB_READ_ACCESS_TOKEN is malformed");
});

test("fails rather than publish a short list", async () => {
  server.use(
    http.get("https://api.themoviedb.org/3/discover/tv", () =>
      HttpResponse.json({ results: [{ id: 1, poster_path: "/p.jpg" }] }),
    ),
  );
  await expect(fetchPopularShows(TOKEN)).rejects.toThrow("only 1 of 12");
});
