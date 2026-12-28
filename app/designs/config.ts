export const designs = {
  wall: {
    label: "Wall",
    about: "A street wall of posters, pasted edge to edge.",
  },
  guide: {
    label: "Guide",
    about: "A ranked listings page you can sort and filter.",
  },
  zap: {
    label: "Zap",
    about: "One show per screen. Flip through the channels.",
  },
} as const;

export type Design = keyof typeof designs;

/**
 * The chosen design. While it is null, all three are built side by side under
 * /wall, /guide and /zap. Name one and it takes over the root of the site; the
 * other folders in app/designs can then be deleted.
 */
export const PICK = null as Design | null;

export const mounted: Design[] = PICK
  ? [PICK]
  : (Object.keys(designs) as Design[]);

const base = (design: Design) => (PICK ? "" : `/${design}`);
export const homePath = (design: Design) => base(design) || "/";
export const showPath = (design: Design, id: number) =>
  `${base(design)}/tvshow/${id}/`;
