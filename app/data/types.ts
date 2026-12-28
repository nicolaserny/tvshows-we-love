export type CastMember = { name: string; role: string };

export type Show = {
  id: number;
  name: string;
  overview: string;
  /** 0 to 100 */
  score: number;
  firstYear: number;
  /** null while the show is still running */
  lastYear: number | null;
  seasons: number;
  genres: string[];
  cast: CastMember[];
  /** YouTube video key */
  trailer: string | null;
  /** TMDB image paths, such as "/abc.jpg" */
  poster: string | null;
  backdrop: string | null;
  /** Subscription services carrying the show in France */
  watchOn: string[];
};
