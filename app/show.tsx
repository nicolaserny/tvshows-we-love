import "@fontsource-variable/big-shoulders";
import "@fontsource-variable/instrument-sans";
import { Link } from "react-router";
import { getShow } from "./data/catalog";
import { Art } from "./shared/art";
import {
  Credits,
  Heart,
  seasons,
  Trailer,
  years,
  wordStyle,
} from "./shared/parts";
import { showSeo } from "./shared/seo";
import { showPath } from "./shared/paths";
import type { Route } from "./+types/show";
import css from "./wall.module.css";

export const loader = ({ params }: Route.LoaderArgs) => getShow(params.id);
export const meta = ({ loaderData }: Route.MetaArgs) =>
  loaderData ? showSeo(loaderData.show) : [];

export default function ShowPage({ loaderData }: Route.ComponentProps) {
  const { show, rank, shows } = loaderData;
  // The posters that come after this one, wrapping around the wall.
  const next = shows
    .map((_, i) => (rank + 1 + i) % shows.length)
    .slice(0, Math.min(6, shows.length - 1));
  return (
    <div className={css.root}>
      <main className={css.show}>
        <div className={css.big}>
          <Link to="/" viewTransition className={css.back}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M11 5l-7 7 7 7M4 12h16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              />
            </svg>
            All shows
          </Link>
          <figure style={{ viewTransitionName: `poster-${show.id}` }}>
            <Art
              show={show}
              rank={rank}
              priority="first"
              decorative
              sizes="(min-width: 800px) 45vw, 100vw"
            />
          </figure>
        </div>
        <article>
          <Link to="/" viewTransition className={css.brand}>
            TV shows we <Heart />
          </Link>
          <h1 style={wordStyle(show)}>{show.name}</h1>
          <p className={css.facts}>
            <b>
              <span className="visually-hidden">Rated </span>
              {show.score}%
            </b>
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
          <ul className={css.cast} role="list">
            {show.cast.map((c) => (
              <li key={c.name + c.role}>
                <b>{c.name}</b>
                {c.role && ` as ${c.role}`}
              </li>
            ))}
          </ul>
          <Trailer key={show.id} show={show} className={css.trailer} />
        </article>
      </main>
      <nav className={css.strip} aria-label="More shows">
        {next.map((i) => (
          <Link
            key={shows[i]!.id}
            to={showPath(shows[i]!.id)}
            className={css.poster}
          >
            <figure>
              <Art
                show={shows[i]!}
                rank={i}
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
