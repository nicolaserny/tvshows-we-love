import "@fontsource-variable/anybody/wdth.css";
import "@fontsource-variable/familjen-grotesk";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { getCatalog } from "../../data/catalog";
import { Art } from "../../shared/art";
import { tint } from "../../shared/images";
import { Credits, Heart, seasons, years } from "../../shared/parts";
import { homeSeo } from "../../shared/seo";
import { homePath, showPath } from "../config";
import type { Route } from "./+types/home";
import { titleLength } from "./title";
import css from "./zap.module.css";

export const loader = () => getCatalog();
export const meta = () => homeSeo(homePath("zap"));

export default function ZapHome({
  loaderData: { shows },
}: Route.ComponentProps) {
  const scroller = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);

  const goTo = (channel: number) =>
    scroller.current?.children[channel]?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });

  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting)
            setCurrent([...scroller.current!.children].indexOf(e.target));
      },
      { root: scroller.current, threshold: 0.6 },
    );
    for (const channel of scroller.current!.children) watcher.observe(channel);
    return () => watcher.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
        e.key
      ];
      const target = step ? current + step : Number(e.key) - 1;
      if (!(target >= 0 && target <= shows.length)) return;
      e.preventDefault();
      goTo(target);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, shows.length]);

  const { bg, ink, pop } = tint(Math.min(current, shows.length - 1));
  return (
    <div
      className={css.home}
      style={{ "--bg": bg, "--ink": ink, "--pop": pop } as CSSProperties}
    >
      <h1 className={css.brand}>
        TV shows we <Heart />
      </h1>
      <main ref={scroller} className={css.scroller}>
        {shows.map((show, rank) => {
          const t = tint(rank);
          return (
            <section
              key={show.id}
              className={css.channel}
              style={
                {
                  "--bg": t.bg,
                  "--ink": t.ink,
                  "--pop": t.pop,
                  "--len": titleLength(show.name),
                } as CSSProperties
              }
            >
              <Link to={showPath("zap", show.id)} aria-label={show.name}>
                <div className={css.screen}>
                  <Art
                    show={show}
                    rank={rank}
                    kind="backdrop"
                    decorative
                    eager={rank === 0}
                    sizes="(min-width: 900px) 60vw, 100vw"
                  />
                </div>
                <h2>{show.name}</h2>
              </Link>
              <div className={css.info}>
                <p className={css.score}>{show.score}%</p>
                <p>
                  {seasons(show)}, {years(show)}
                  <br />
                  {show.genres.slice(0, 3).join(", ")}
                </p>
                <p className={css.blurb}>{show.overview}</p>
              </div>
            </section>
          );
        })}
        <section className={css.end}>
          <Credits />
        </section>
      </main>
      <nav className={css.remote} aria-label="Channels">
        {shows.map((show, i) => (
          <button
            key={show.id}
            type="button"
            title={show.name}
            aria-label={`Channel ${i + 1}, ${show.name}`}
            aria-current={i === current || undefined}
            onClick={() => goTo(i)}
          >
            {i + 1}
          </button>
        ))}
      </nav>
    </div>
  );
}
