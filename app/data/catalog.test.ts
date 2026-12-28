import { beforeEach, expect, test, vi } from "vitest";
import { TOKEN } from "../test/tmdb-api";
import { getShow, getShows } from "./catalog";
import { sampleShows } from "./sample";

beforeEach(() => {
  delete (globalThis as { __shows?: unknown }).__shows;
  vi.stubEnv("TMDB_READ_ACCESS_TOKEN", undefined);
  vi.stubEnv("CONTEXT", undefined);
});

test("uses TMDB when there is a token", async () => {
  vi.stubEnv("TMDB_READ_ACCESS_TOKEN", TOKEN);
  expect((await getShows())[0]).toMatchObject({ id: 1, name: "Show 1" });
});

test("uses sample shows without a token", async () => {
  expect(await getShows()).toBe(sampleShows);
});

test("never builds the production site from sample shows", async () => {
  vi.stubEnv("CONTEXT", "production");
  await expect(getShows()).rejects.toThrow("TMDB_READ_ACCESS_TOKEN");
});

test("finds a show by its id, and answers 404 otherwise", async () => {
  expect(await getShow("1396")).toMatchObject({
    rank: 2,
    show: { name: "Breaking Bad" },
  });
  await expect(getShow("0")).rejects.toMatchObject({ status: 404 });
});

test("tries again after a failure", async () => {
  vi.stubEnv("TMDB_READ_ACCESS_TOKEN", "wrong-token");
  await expect(getShows()).rejects.toThrow("401");
  vi.stubEnv("TMDB_READ_ACCESS_TOKEN", TOKEN);
  await expect(getShows()).resolves.toHaveLength(12);
});
