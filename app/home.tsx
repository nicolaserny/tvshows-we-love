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

// The shows on a double tile. With the title, they fill every row of the wall
// exactly, whether it has 3, 4 or 6 columns.
const doubled = [0, 6, 13, 17];

export const loader = () => getShows();
export const meta = () => homeSeo();

export default function Home({ loaderData: shows }: Route.ComponentProps) {
  return (
    <div className={css.root}>
      <main className={css.wall}>
        <header className={`${css.title} ${css.double}`}>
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
            className={`${css.poster} ${doubled.includes(rank) ? css.double : ""}`}
            aria-label={`${show.name}, rated ${show.score}%`}
          >
            <figure style={{ viewTransitionName: `poster-${show.id}` }}>
              <Art
                show={show}
                rank={rank}
                priority={rank === 0 ? "first" : rank < 5 ? "early" : undefined}
                sizes={
                  doubled.includes(rank)
                    ? "(min-width: 1000px) 34vw, (min-width: 640px) 50vw, 67vw"
                    : "(min-width: 1000px) 17vw, (min-width: 640px) 25vw, 34vw"
                }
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
