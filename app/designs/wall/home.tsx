import "@fontsource-variable/big-shoulders";
import "@fontsource-variable/instrument-sans";
import { Link } from "react-router";
import { getCatalog } from "../../data/catalog";
import { Art } from "../../shared/art";
import { Credits, Heart } from "../../shared/parts";
import { homeSeo } from "../../shared/seo";
import { homePath, showPath } from "../config";
import type { Route } from "./+types/home";
import css from "./wall.module.css";

export const loader = () => getCatalog();
export const meta = () => homeSeo(homePath("wall"));

export default function WallHome({
  loaderData: { shows },
}: Route.ComponentProps) {
  return (
    <div className={css.root}>
      <main className={css.wall}>
        <header className={css.title}>
          <h1>
            TV shows we <Heart />
          </h1>
          <p>
            The {shows.length} most popular series this week. Pick a poster.
          </p>
        </header>
        {shows.map((show, rank) => (
          <Link
            key={show.id}
            to={showPath("wall", show.id)}
            viewTransition
            className={css.poster}
            aria-label={`${show.name}, rated ${show.score}%`}
          >
            <figure style={{ viewTransitionName: `poster-${show.id}` }}>
              <Art
                show={show}
                rank={rank}
                kind="poster"
                eager={rank < 4}
                sizes="(min-width: 1000px) 34vw, 67vw"
              />
            </figure>
            <span className={css.sticker}>{show.score}%</span>
          </Link>
        ))}
      </main>
      <Credits className={css.credits} />
    </div>
  );
}
