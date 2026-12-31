import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { beforeEach, expect, test, vi } from "vitest";
import { renderApp } from "./test/render-app";
import { server, tmdbShow, TOKEN } from "./test/tmdb-api";

beforeEach(() => {
  delete (globalThis as { __shows?: unknown }).__shows;
  vi.stubEnv("TMDB_READ_ACCESS_TOKEN", TOKEN);
});

const title = (name: string) =>
  screen.findByRole("heading", { level: 1, name });

const serveShow = (overrides: Parameters<typeof tmdbShow>[0]) =>
  server.use(
    http.get("https://api.themoviedb.org/3/tv/1", () =>
      HttpResponse.json(tmdbShow(overrides)),
    ),
  );

test("the wall shows twenty posters with their scores", async () => {
  renderApp("/");
  await title("TV shows we love");
  const posters = within(screen.getByRole("main")).getAllByRole("link");
  expect(posters).toHaveLength(20);
  expect(posters[0]).toHaveAccessibleName("Show 1, rated 85%");
  expect(posters[0]).toHaveAttribute("href", "/tvshow/1/");
});

test("a poster opens its show, and the brand leads back", async () => {
  renderApp("/");
  await userEvent.click(await screen.findByRole("link", { name: /^Show 3,/ }));
  expect(await title("Show 3")).toHaveFocus();
  await userEvent.click(screen.getByRole("link", { name: "TV shows we love" }));
  await title("TV shows we love");
});

test("the back button returns to the poster that was opened", async () => {
  renderApp("/");
  await userEvent.click(await screen.findByRole("link", { name: /^Show 18,/ }));
  await title("Show 18");
  await userEvent.click(screen.getByRole("link", { name: "All shows" }));
  await title("TV shows we love");
  expect(screen.getByRole("link", { name: /^Show 18,/ })).toHaveFocus();
});

test("a show page lists its facts", async () => {
  renderApp("/tvshow/1/");
  await title("Show 1");
  expect(screen.getByText(/Rated/).parentElement).toHaveTextContent(
    "Rated 85%",
  );
  expect(screen.getByText(/3 seasons, 2019–2023/)).toHaveTextContent(
    "Sci-Fi, Fantasy, Drama",
  );
  expect(screen.getByText("Canal+")).toBeVisible();
  expect(screen.getByRole("listitem")).toHaveTextContent("Ada as Herself");
});

test("YouTube loads only when the trailer is played", async () => {
  renderApp("/tvshow/1/");
  await title("Show 1");
  expect(screen.queryByTitle("Show 1 trailer")).not.toBeInTheDocument();
  await userEvent.click(screen.getByRole("button", { name: /trailer/ }));
  expect(screen.getByTitle("Show 1 trailer")).toHaveAttribute(
    "src",
    expect.stringContaining("youtube-nocookie.com/embed/trailer"),
  );
});

test("the player takes the focus when it opens", async () => {
  renderApp("/tvshow/1/");
  await title("Show 1");
  await userEvent.click(screen.getByRole("button", { name: /trailer/ }));
  expect(screen.getByTitle("Show 1 trailer")).toHaveFocus();
});

test("moving to another show stops the trailer", async () => {
  renderApp("/tvshow/1/");
  await title("Show 1");
  await userEvent.click(screen.getByRole("button", { name: /trailer/ }));
  await userEvent.click(screen.getByRole("link", { name: "Show 2" }));
  await title("Show 2");
  expect(screen.getByRole("button", { name: /trailer/ })).toBeVisible();
});

test("a show without trailer or streaming service leaves them out", async () => {
  serveShow({ videos: { results: [] }, "watch/providers": { results: {} } });
  renderApp("/tvshow/1/");
  await title("Test show");
  expect(screen.queryByRole("button")).not.toBeInTheDocument();
  expect(screen.queryByText(/in France on/)).not.toBeInTheDocument();
});
