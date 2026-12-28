import "@fontsource-variable/big-shoulders";
import "@fontsource-variable/instrument-sans";
import { Link } from "react-router";
import { getShows } from "./data/catalog";
import { Art } from "./shared/art";
import { Credits, Heart } from "./shared/parts";
import { homeSeo } from "./shared/seo";
import { showPath } from "./shared/paths";
import type { Route } from "./+types/home";
import css from "./wall.module.css";

// The widths of the tiles, as laid out in wall.module.css.
const posterSizes = (rank: number) => {
  if (rank === 0 || rank === 5)
    return "(min-width: 1000px) 34vw, (min-width: 640px) 50vw, 67vw";
  if (rank >= 10)
    return "(min-width: 1000px) 17vw, (min-width: 640px) 50vw, 34vw";
  return "(min-width: 1000px) 17vw, (min-width: 640px) 25vw, 34vw";
};

export const loader = () => getShows();
export const meta = () => homeSeo();

export default function Home({ loaderData: shows }: Route.ComponentProps) {
  return (
    <div className={css.root}>
      <main className={css.wall}>
        <header className={css.title}>
          <h1>
            TV <br />
            shows <br />
            we <Heart />
          </h1>
          <p>
            The {shows.length} most popular series this week. Pick a poster.
          </p>
        </header>
        {shows.map((show, rank) => (
          <Link
            key={show.id}
            to={showPath(show.id)}
            viewTransition
            className={css.poster}
            aria-label={`${show.name}, rated ${show.score}%`}
          >
            <figure style={{ viewTransitionName: `poster-${show.id}` }}>
              <Art
                show={show}
                rank={rank}
                priority={rank === 0 ? "first" : rank < 4 ? "early" : undefined}
                sizes={posterSizes(rank)}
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
