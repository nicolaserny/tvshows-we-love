import type { MetaDescriptor } from "react-router";
import type { Show } from "../data/types";
import { imageUrl } from "./images";
import { showPath } from "./paths";

export const SITE_URL = "https://www.tvshows-welove.fr";
const SITE_NAME = "TV Shows we love";

function seo(title: string, description: string, path: string, image: string) {
  return [
    { title: `${title} - ${SITE_NAME}` },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: SITE_URL + path },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: image },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@nicolaserny" },
  ] satisfies MetaDescriptor[];
}

export const homeSeo = () =>
  seo(
    "Discover popular TV shows",
    "The most popular TV shows right now, with ratings, cast, trailers and where to watch them. Updated weekly.",
    "/",
    `${SITE_URL}/ogimage.png`,
  );

export const showSeo = (show: Show) =>
  seo(
    show.name,
    show.overview.length <= 150
      ? show.overview
      : `${show.overview.slice(0, 148)}...`,
    showPath(show.id),
    show.backdrop
      ? imageUrl(show.backdrop, "w1280")
      : `${SITE_URL}/ogimage.png`,
  );
