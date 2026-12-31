import { getShows } from "./data/catalog";
import { showPath } from "./shared/paths";
import { SITE_URL } from "./shared/seo";

export async function loader() {
  const shows = await getShows();
  const urls = ["/", ...shows.map((s) => showPath(s.id))]
    .map(
      (p) =>
        `<url><loc>${SITE_URL}${p}</loc><changefreq>weekly</changefreq></url>`,
    )
    .join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
    { headers: { "content-type": "application/xml" } },
  );
}
