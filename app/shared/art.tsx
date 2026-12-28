import type { ReactNode } from "react";
import type { Show } from "../data/types";
import { imageUrl, tint } from "./images";

type Props = {
  show: Show;
  rank: number;
  kind: "poster" | "backdrop";
  sizes: string;
  eager?: boolean;
  className?: string;
  /** Set when the show's name is already next to the image. */
  decorative?: boolean;
};

const widths = { poster: [185, 342, 500, 780], backdrop: [780, 1280] };

/** A TMDB image, or a drawn stand-in when there is none. */
export function Art({
  show,
  rank,
  kind,
  sizes,
  eager,
  className,
  decorative,
}: Props) {
  const path = show[kind];
  const alt = decorative ? "" : show.name;
  const [w, h] = kind === "poster" ? [2, 3] : [16, 9];
  if (!path) return <Drawn {...{ show, rank, kind, className, alt }} />;
  return (
    <img
      className={className}
      src={imageUrl(path, kind === "poster" ? "w500" : "w1280")}
      srcSet={widths[kind]
        .map((x) => `${imageUrl(path, `w${x}`)} ${x}w`)
        .join(", ")}
      sizes={sizes}
      width={w * 100}
      height={h * 100}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
    />
  );
}

// Each motif is drawn in a 200 x 200 box.
const motifs: ((pop: string, ink: string) => ReactNode)[] = [
  (pop, ink) => (
    <>
      <circle cx="100" cy="100" r="78" fill={pop} />
      <path d="M22 100a78 78 0 0 0 156 0z" fill={ink} />
    </>
  ),
  (pop, ink) => (
    <>
      <path d="M0 200V150H50V100H100V50H150V0H200V200z" fill={pop} />
      <circle cx="45" cy="45" r="32" fill={ink} />
    </>
  ),
  (pop, ink) => (
    <>
      <path d="M100 8 192 184H8z" fill={pop} />
      <circle cx="100" cy="126" r="34" fill={ink} />
    </>
  ),
  (pop, ink) => (
    <>
      <path d="M0 100Q100-20 200 100Q100 220 0 100z" fill={ink} />
      <circle cx="100" cy="100" r="42" fill={pop} />
    </>
  ),
  (pop, ink) => (
    <>
      <path d="M0 190a100 100 0 0 1 200 0z" fill={pop} />
      <path d="M40 190a60 60 0 0 1 120 0z" fill={ink} />
      <circle cx="100" cy="46" r="22" fill={ink} />
    </>
  ),
];

function Drawn({
  show,
  rank,
  kind,
  className,
  alt,
}: Pick<Props, "show" | "rank" | "kind" | "className"> & { alt: string }) {
  const { bg, ink, pop } = tint(rank);
  const poster = kind === "poster";
  const words = show.name.split(" ");
  const longest = Math.max(...words.map((x) => x.length));
  const size = Math.min(40, 300 / longest, 100 / words.length);
  return (
    <svg
      className={className}
      viewBox={poster ? "0 0 200 300" : "0 0 480 270"}
      preserveAspectRatio={poster ? "xMidYMin slice" : "xMidYMid slice"}
      role={alt ? "img" : undefined}
      aria-hidden={alt ? undefined : true}
      aria-label={alt || undefined}
    >
      <rect width="480" height="300" fill={poster ? bg : pop} />
      <g
        transform={
          poster ? "translate(0 100)" : "translate(95 -10) scale(1.45)"
        }
      >
        {motifs[rank % motifs.length]!(poster ? pop : bg, ink)}
      </g>
      {poster && (
        <text fill={ink} fontSize={size} fontWeight="800" letterSpacing="-.5">
          {words.map((word, i) => (
            <tspan key={i} x="12" y={16 + size * 0.8 + i * size * 0.95}>
              {word}
            </tspan>
          ))}
        </text>
      )}
    </svg>
  );
}
