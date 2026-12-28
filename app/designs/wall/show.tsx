import "@fontsource-variable/big-shoulders";
import "@fontsource-variable/instrument-sans";
import { Link } from "react-router";
import { getShow } from "../../data/catalog";
import { Art } from "../../shared/art";
import {
  Credits,
  Heart,
  seasons,
  Trailer,
  years,
  wordStyle,
} from "../../shared/parts";
import { showSeo } from "../../shared/seo";
import { homePath, showPath } from "../config";
import type { Route } from "./+types/show";
import css from "./wall.module.css";

export const loader = ({ params }: Route.LoaderArgs) => getShow(params.id);
export const meta = ({ loaderData }: Route.MetaArgs) =>
  loaderData
    ? showSeo(loaderData.show, showPath("wall", loaderData.show.id))
    : [];

export default function WallShow({ loaderData }: Route.ComponentProps) {
  const { show, rank, shows } = loaderData;
  // The posters that come after this one, wrapping around the wall.
  const next = shows
    .map((_, i) => (rank + 1 + i) % shows.length)
    .slice(0, Math.min(6, shows.length - 1));
  return (
    <div className={css.root}>
      <main className={css.show}>
        <figure
          className={css.big}
          style={{ viewTransitionName: `poster-${show.id}` }}
        >
          <Art
            show={show}
            rank={rank}
            kind="poster"
            eager
            decorative
            sizes="(min-width: 800px) 45vw, 100vw"
          />
        </figure>
        <article>
          <Link to={homePath("wall")} viewTransition className={css.back}>
            TV shows we <Heart />
          </Link>
          <h1 style={wordStyle(show)}>{show.name}</h1>
          <p className={css.facts}>
            <b>{show.score}%</b>
            <span>
              {seasons(show)}, {years(show)}
              <br />
              {show.genres.join(", ")}
            </span>
          </p>
          <p className={css.overview}>{show.overview}</p>
          {show.watchOn.length > 0 && (
            <>
              <h2>Watch it in France on</h2>
              <p>{show.watchOn.join(", ")}</p>
            </>
          )}
          <h2>Starring</h2>
          <ul className={css.cast}>
            {show.cast.map((c) => (
              <li key={c.name + c.role}>
                <b>{c.name}</b> {c.role}
              </li>
            ))}
          </ul>
          <Trailer show={show} className={css.trailer} />
        </article>
      </main>
      <nav className={css.strip} aria-label="More shows">
        {next.map((i) => (
          <Link
            key={shows[i]!.id}
            to={showPath("wall", shows[i]!.id)}
            className={css.poster}
          >
            <figure>
              <Art
                show={shows[i]!}
                rank={i}
                kind="poster"
                sizes="(min-width: 800px) 17vw, 34vw"
              />
            </figure>
          </Link>
        ))}
      </nav>
      <Credits className={css.credits} />
    </div>
  );
}
