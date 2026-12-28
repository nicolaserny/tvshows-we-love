import "@fontsource-variable/anybody/wdth.css";
import "@fontsource-variable/familjen-grotesk";
import type { CSSProperties } from "react";
import { Link } from "react-router";
import { getShow } from "../../data/catalog";
import { Art } from "../../shared/art";
import { tint } from "../../shared/images";
import { Credits, Heart, seasons, Trailer, years } from "../../shared/parts";
import { showSeo } from "../../shared/seo";
import { homePath, showPath } from "../config";
import type { Route } from "./+types/show";
import { titleLength } from "./title";
import css from "./zap.module.css";

export const loader = ({ params }: Route.LoaderArgs) => getShow(params.id);
export const meta = ({ loaderData }: Route.MetaArgs) =>
  loaderData
    ? showSeo(loaderData.show, showPath("zap", loaderData.show.id))
    : [];

export default function ZapShow({ loaderData }: Route.ComponentProps) {
  const { show, rank, shows } = loaderData;
  const { bg, ink, pop } = tint(rank);
  const at = (offset: number) =>
    shows[(rank + offset + shows.length) % shows.length]!;
  return (
    <div
      className={css.show}
      style={
        {
          "--bg": bg,
          "--ink": ink,
          "--pop": pop,
          "--len": titleLength(show.name),
        } as CSSProperties
      }
    >
      <header>
        <Link to={homePath("zap")} className={css.brand}>
          TV shows we <Heart />
        </Link>
        <nav aria-label="Channels">
          <Link to={showPath("zap", at(-1).id)} title={at(-1).name}>
            Previous
          </Link>
          <Link to={showPath("zap", at(1).id)} title={at(1).name}>
            Next
          </Link>
        </nav>
      </header>
      <main>
        <div className={css.screen}>
          {show.trailer ? (
            <Trailer key={show.id} show={show} />
          ) : (
            <Art
              show={show}
              rank={rank}
              kind="backdrop"
              decorative
              eager
              sizes="100vw"
            />
          )}
        </div>
        <h1>{show.name}</h1>
        <div className={css.details}>
          <div>
            <p className={css.score}>{show.score}%</p>
            <p>
              {seasons(show)}, {years(show)}
              <br />
              {show.genres.join(", ")}
            </p>
            {show.watchOn.length > 0 && (
              <p>In France on {show.watchOn.join(", ")}</p>
            )}
          </div>
          <p className={css.overview}>{show.overview}</p>
          <ul>
            {show.cast.map((c) => (
              <li key={c.name + c.role}>
                <b>{c.name}</b> {c.role}
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Credits />
    </div>
  );
}
