import "@fontsource-variable/libre-franklin";
import { Link } from "react-router";
import { getShow } from "../../data/catalog";
import { Art } from "../../shared/art";
import { imageUrl } from "../../shared/images";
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
import css from "./guide.module.css";

export const loader = ({ params }: Route.LoaderArgs) => getShow(params.id);
export const meta = ({ loaderData }: Route.MetaArgs) =>
  loaderData
    ? showSeo(loaderData.show, showPath("guide", loaderData.show.id))
    : [];

export default function GuideShow({ loaderData }: Route.ComponentProps) {
  const { show, rank, shows } = loaderData;
  const facts = [
    ["Rating", `${show.score}%`],
    ["Popularity", `Number ${rank + 1} this week`],
    ["Length", seasons(show)],
    ["On air", years(show)],
    ["Genre", show.genres.join(", ")],
    ["Made for", show.network],
    ["Watch in France", show.watchOn.join(", ")],
  ].filter(([, value]) => value);
  const previous = shows[rank - 1];
  const next = shows[rank + 1];
  return (
    <div className={css.root}>
      <header className={css.slim}>
        <Link to={homePath("guide")}>
          TV shows we <Heart />
        </Link>
      </header>
      <main className={css.show}>
        <Art
          show={show}
          rank={rank}
          kind="backdrop"
          eager
          decorative
          sizes="100vw"
          className={css.hero}
        />
        <div className={css.heading} style={wordStyle(show)}>
          <span className={css.rank}>{rank + 1}</span>
          <h1>{show.name}</h1>
        </div>
        <div className={css.columns}>
          <div>
            <p className={css.overview}>{show.overview}</p>
            <Trailer show={show} className={css.trailer} />
            <h2>Cast</h2>
            <ul className={css.cast}>
              {show.cast.map((c) => (
                <li key={c.name + c.role}>
                  {c.photo && (
                    <img
                      src={imageUrl(c.photo, "w185")}
                      alt=""
                      loading="lazy"
                    />
                  )}
                  <span>
                    <strong>{c.name}</strong>
                    {c.role}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <dl className={css.facts}>
            {facts.map(([term, value]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <nav className={css.pager} aria-label="Ranking">
          {[previous, next].map(
            (s) =>
              s && (
                <Link key={s.id} to={showPath("guide", s.id)}>
                  <span className={css.rank}>{shows.indexOf(s) + 1}</span>
                  {s.name}
                </Link>
              ),
          )}
        </nav>
      </main>
      <Credits className={css.credits} />
    </div>
  );
}
