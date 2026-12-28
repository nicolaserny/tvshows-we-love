import type { MetaDescriptor } from "react-router";
import type { Show } from "../data/types";
import { imageUrl } from "./images";
import { showPath } from "./paths";

export const SITE_URL = "https://www.tvshows-welove.fr";
const SITE_NAME = "TV Shows we love";

type Image = { url: string; width: number; height: number };

function seo(title: string, description: string, path: string, image: Image) {
  return [
    { title: `${title} - ${SITE_NAME}` },
    { name: "description", content: description },
    { tagName: "link", rel: "canonical", href: SITE_URL + path },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:type", content: "website" },
    { property: "og:url", content: SITE_URL + path },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: image.url },
    { property: "og:image:width", content: String(image.width) },
    { property: "og:image:height", content: String(image.height) },
    { property: "og:image:alt", content: title },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:site", content: "@nicolaserny" },
  ] satisfies MetaDescriptor[];
}

const siteImage = { url: `${SITE_URL}/ogimage.png`, width: 1200, height: 630 };

export const homeSeo = (): MetaDescriptor[] => [
  ...seo(
    "Discover popular TV shows",
    "The most popular TV shows right now, with ratings, cast, trailers and where to watch them. Updated weekly.",
    "/",
    siteImage,
  ),
  {
    // Google takes the name it shows in results from here.
    "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
  },
];

function describe({ name, overview }: Show) {
  if (!overview)
    return `${name}: rating, cast, trailer and where to watch it in France.`;
  if (overview.length <= 150) return overview;
  return `${overview.slice(0, 148).replace(/\s+\S*$/, "")}...`;
}

export const showSeo = (show: Show) =>
  seo(
    show.name,
    describe(show),
    showPath(show.id),
    show.backdrop
      ? { url: imageUrl(show.backdrop, "w1280"), width: 1280, height: 720 }
      : siteImage,
  );
