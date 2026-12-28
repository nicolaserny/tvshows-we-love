export const imageUrl = (path: string, size: string) =>
  `https://image.tmdb.org/t/p/${size}${path}`;

// Flat grounds and inks. Used by the Zap design and by the drawn posters.
const tints = [
  { bg: "#0f5c8c", ink: "#ffffff", pop: "#ffd23f" },
  { bg: "#f2b632", ink: "#2a1405", pop: "#c5321f" },
  { bg: "#d8412f", ink: "#ffffff", pop: "#ffc9d6" },
  { bg: "#f6a6c1", ink: "#3d0a24", pop: "#c4163f" },
  { bg: "#4a1259", ink: "#ffffff", pop: "#ff7a59" },
  { bg: "#0f7b6c", ink: "#ffffff", pop: "#f9d65c" },
  { bg: "#ef7b2e", ink: "#2b0f02", pop: "#fff0b8" },
  { bg: "#2a3bb7", ink: "#ffffff", pop: "#ff9ec0" },
] as const;

export const tint = (rank: number) => tints[rank % tints.length]!;
