import { getCatalog } from "./data/catalog";
import { homePath, mounted, showPath } from "./designs/config";
import { SITE_URL } from "./shared/seo";

export async function loader() {
  const { shows } = await getCatalog();
  const urls = mounted
    .flatMap((d) => [homePath(d), ...shows.map((s) => showPath(d, s.id))])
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
