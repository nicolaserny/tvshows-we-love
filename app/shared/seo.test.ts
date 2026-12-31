import { expect, test } from "vitest";
import { toShow } from "../data/tmdb";
import { tmdbShow } from "../test/tmdb-api";
import { showSeo } from "./seo";

const tags = (overrides: Parameters<typeof tmdbShow>[0]) =>
  showSeo(toShow(tmdbShow(overrides)));

test("cuts long descriptions between words", () => {
  expect(tags({ overview: "word ".repeat(60) })).toContainEqual({
    name: "description",
    content: expect.stringMatching(/^(word )+word\.\.\.$/),
  });
});

test("describes a show that has no overview", () => {
  expect(tags({ overview: "" })).toContainEqual({
    name: "description",
    content: expect.stringContaining("Test show"),
  });
});

test("points search engines and shared links to the same address", () => {
  const url = "https://www.tvshows-welove.fr/tvshow/1/";
  expect(tags({})).toContainEqual(
    expect.objectContaining({ rel: "canonical", href: url }),
  );
  expect(tags({})).toContainEqual({ property: "og:url", content: url });
});

test("shares the site image when a show has none", () => {
  expect(tags({ backdrop_path: null })).toContainEqual({
    property: "og:image",
    content: "https://www.tvshows-welove.fr/ogimage.png",
  });
});
