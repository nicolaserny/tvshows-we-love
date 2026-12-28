import "@fontsource-variable/libre-franklin";
import { useState } from "react";
import { Link } from "react-router";
import { getCatalog } from "../../data/catalog";
import type { Show } from "../../data/types";
import { Art } from "../../shared/art";
import { Credits, Heart, seasons, years } from "../../shared/parts";
import { homeSeo } from "../../shared/seo";
import { homePath, showPath } from "../config";
import type { Route } from "./+types/home";
import css from "./guide.module.css";

export const loader = () => getCatalog();
export const meta = () => homeSeo(homePath("guide"));

type Ranked = { show: Show; rank: number };

const sorts = {
  popular: { label: "Most popular", by: (a, b) => a.rank - b.rank },
  rated: { label: "Best rated", by: (a, b) => b.show.score - a.show.score },
  newest: {
    label: "Newest",
    by: (a, b) => b.show.firstYear - a.show.firstYear,
  },
} satisfies Record<
  string,
  { label: string; by: (a: Ranked, b: Ranked) => number }
>;

export default function GuideHome({ loaderData }: Route.ComponentProps) {
  const [sort, setSort] = useState<keyof typeof sorts>("popular");
  const [genre, setGenre] = useState("");
  const [hovered, setHovered] = useState<number>();

  const all = loaderData.shows.map((show, rank) => ({ show, rank }));
  const genres = [...new Set(all.flatMap((r) => r.show.genres))].sort();
  const list = all
    .filter((r) => !genre || r.show.genres.includes(genre))
    .sort(sorts[sort].by);
  const cover = list.find((r) => r.show.id === hovered) ?? list[0];

  return (
    <div className={css.root}>
      <header className={css.masthead}>
        <h1>
          TV shows we <Heart />
        </h1>
        <p>
          The {all.length} most popular series this week, updated every Sunday
        </p>
      </header>
      <main className={css.home}>
        <section>
          <div className={css.controls}>
            <label>
              Sort by
              <select
                id="sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as keyof typeof sorts)}
              >
                {Object.entries(sorts).map(([key, s]) => (
                  <option key={key} value={key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Genre
              <select
                id="genre"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
              >
                <option value="">All genres</option>
                {genres.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
          </div>
          <ol className={css.list}>
            {list.map(({ show, rank }) => (
              <li key={show.id}>
                <Link
                  to={showPath("guide", show.id)}
                  data-current={cover?.show.id === show.id || undefined}
                  onMouseEnter={() => setHovered(show.id)}
                  onFocus={() => setHovered(show.id)}
                >
                  <span className={css.rank} aria-label={`Number ${rank + 1}`}>
                    {rank + 1}
                  </span>
                  <Art
                    show={show}
                    rank={rank}
                    kind="poster"
                    sizes="72px"
                    className={css.thumb}
                    decorative
                    eager={rank < 5}
                  />
                  <span className={css.name}>
                    <strong>{show.name}</strong>
                    <small>
                      {show.genres.slice(0, 3).join(", ")}
                      <br />
                      {seasons(show)}, {years(show)}
                    </small>
                  </span>
                  <span className={css.score}>{show.score}%</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
        {cover && (
          <aside className={css.cover}>
            <div>
              <h2>{cover.show.name}</h2>
              <p>{cover.show.overview}</p>
              <p className={css.with}>
                With{" "}
                {cover.show.cast
                  .slice(0, 4)
                  .map((c) => c.name)
                  .join(", ")}
              </p>
              {cover.show.watchOn.length > 0 && (
                <p className={css.with}>
                  On {cover.show.watchOn.slice(0, 3).join(", ")}
                </p>
              )}
            </div>
            <Art
              show={cover.show}
              rank={cover.rank}
              kind="backdrop"
              eager
              decorative
              sizes="(min-width: 960px) 55vw, 100vw"
            />
          </aside>
        )}
      </main>
      <Credits className={css.credits} />
    </div>
  );
}
