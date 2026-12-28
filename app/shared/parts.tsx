import { useState, type CSSProperties } from "react";
import type { Show } from "../data/types";
import { imageUrl } from "./images";
import css from "./parts.module.css";

export const years = (s: Show) =>
  s.lastYear === s.firstYear
    ? `${s.firstYear}`
    : s.lastYear
      ? `${s.firstYear}–${s.lastYear}`
      : `since ${s.firstYear}`;

/** Lets the big headings shrink so that their longest word fits on a line. */
export const wordStyle = (s: Show) =>
  ({
    "--word": Math.max(...s.name.split(" ").map((w) => w.length)),
  }) as CSSProperties;

export const seasons = (s: Show) =>
  `${s.seasons} ${s.seasons === 1 ? "season" : "seasons"}`;

export const Heart = () => (
  <svg viewBox="0 0 33 29" fill="currentColor" role="img" aria-label="love">
    <path d="M31.35 6.247a9.395 9.395 0 00-2.055-2.992 9.553 9.553 0 00-3.036-2.005 9.588 9.588 0 00-3.7-.733A9.65 9.65 0 0016.5 2.652 9.65 9.65 0 0010.44.517a9.587 9.587 0 00-3.7.733 9.533 9.533 0 00-3.035 2.005A9.338 9.338 0 00.891 9.93c0 1.203.245 2.457.733 3.733.408 1.066.994 2.171 1.742 3.288 1.185 1.767 2.814 3.61 4.838 5.477 3.353 3.097 6.674 5.236 6.815 5.323l.856.55c.38.241.867.241 1.247 0l.856-.55c.14-.09 3.458-2.226 6.814-5.323 2.024-1.868 3.653-3.71 4.839-5.477.748-1.117 1.337-2.222 1.741-3.288.488-1.276.734-2.53.734-3.733a9.2 9.2 0 00-.755-3.682z" />
  </svg>
);

// The button that had the focus is gone once the player opens.
const focus = (player: HTMLIFrameElement | null) => player?.focus();

/** Loads YouTube only once the visitor asks for the video. */
export function Trailer({
  show,
  className,
}: {
  show: Show;
  className?: string;
}) {
  const [playing, setPlaying] = useState(false);
  if (!show.trailer) return null;
  return (
    <div className={`${css.trailer} ${className ?? ""}`}>
      {playing ? (
        <iframe
          ref={focus}
          title={`${show.name} trailer`}
          src={`https://www.youtube-nocookie.com/embed/${show.trailer}?autoplay=1`}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)}>
          <img
            src={
              show.backdrop
                ? imageUrl(show.backdrop, "w1280")
                : `https://i.ytimg.com/vi/${show.trailer}/hqdefault.jpg`
            }
            alt=""
            loading="lazy"
          />
          <span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 3v18l15-9z" fill="currentColor" />
            </svg>
            Play the trailer
          </span>
        </button>
      )}
    </div>
  );
}

/** TMDB and JustWatch both require this credit. */
export const Credits = ({ className }: { className?: string }) => (
  <footer className={`${css.credits} ${className ?? ""}`}>
    <p>
      Data and images from <a href="https://www.themoviedb.org/">TMDB</a>. This
      product uses the TMDB API but is not endorsed or certified by TMDB.
      Streaming availability in France by{" "}
      <a href="https://www.justwatch.com/">JustWatch</a>.
    </p>
    <p>
      Made by{" "}
      <a href="https://github.com/nicolaserny/tvshows-we-love">Nicolas Erny</a>.
      Updated weekly.
    </p>
  </footer>
);
