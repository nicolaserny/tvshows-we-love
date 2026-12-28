import { afterEach, expect, test, vi } from "vitest";
import { fetchPopularShows, toShow, type TmdbShow } from "./tmdb";

const raw: TmdbShow = {
  id: 1,
  name: "Test show",
  tagline: "",
  overview: "About tests.",
  vote_average: 8.46,
  first_air_date: "2019-04-01",
  last_air_date: "2023-05-01",
  in_production: false,
  number_of_seasons: 3,
  genres: [{ name: "Sci-Fi & Fantasy" }, { name: "Drama" }],
  networks: [],
  poster_path: "/p.jpg",
  backdrop_path: null,
  credits: { cast: [{ name: "A", character: "B", profile_path: null }] },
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
};

afterEach(() => vi.unstubAllGlobals());

test("maps a TMDB show", () => {
  expect(toShow(raw)).toMatchObject({
    score: 85,
    firstYear: 2019,
    lastYear: 2023,
    genres: ["Sci-Fi", "Fantasy", "Drama"],
    network: null,
    trailer: "trailer",
    watchOn: ["Canal+"],
  });
});

test("falls back to a teaser, then to nothing", () => {
  const videos = (results: TmdbShow["videos"]["results"]) =>
    toShow({ ...raw, videos: { results } }).trailer;
  expect(videos(raw.videos.results.slice(0, 2))).toBe("teaser");
  expect(videos([])).toBeNull();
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
  expect(
    toShow({ ...raw, "watch/providers": { results: { FR: { flatrate } } } })
      .watchOn,
  ).toEqual(["Netflix", "Amazon Prime Video", "Paramount+"]);
});

test("a running show has no last year, and providers may be missing", () => {
  const show = toShow({
    ...raw,
    in_production: true,
    "watch/providers": { results: {} },
  });
  expect(show.lastYear).toBeNull();
  expect(show.watchOn).toEqual([]);
});

const stubApi = () => {
  const fetchMock = vi.fn(async (url: URL, _init?: RequestInit) =>
    Response.json(
      url.pathname.endsWith("/discover/tv")
        ? {
            results: Array.from({ length: 20 }, (_, id) => ({
              id,
              poster_path: id === 0 ? null : "/p.jpg",
            })),
          }
        : { ...raw, id: Number(url.pathname.split("/").at(-1)) },
    ),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

test("fetches twelve shows with a poster, in popularity order", async () => {
  const fetchMock = stubApi();
  const shows = await fetchPopularShows({ token: "t", apiKey: "k" });
  expect(shows.map((s) => s.id)).toEqual(
    Array.from({ length: 12 }, (_, i) => i + 1),
  );
  // The token wins over the key, and stays out of the URL.
  expect(fetchMock.mock.calls[0]![1]!.headers).toEqual({
    authorization: "Bearer t",
  });
  expect(fetchMock.mock.calls[0]![0].searchParams.has("api_key")).toBe(false);
});

test("supports the v3 key, and never leaks it in errors", async () => {
  const fetchMock = stubApi();
  await fetchPopularShows({ apiKey: "secret" });
  expect(fetchMock.mock.calls[0]![0].searchParams.get("api_key")).toBe(
    "secret",
  );
  vi.stubGlobal("fetch", async () => new Response("", { status: 401 }));
  await expect(fetchPopularShows({ apiKey: "secret" })).rejects.toThrow(
    "TMDB /discover/tv answered 401",
  );
});
