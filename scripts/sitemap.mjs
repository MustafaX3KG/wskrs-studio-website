// Generates public/sitemap.xml from the project list. Runs before each build.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const SITE = "https://wskrs.studio";
const slugs = JSON.parse(
  readFileSync(new URL("../src/components/wskrs/archive.json", import.meta.url), "utf8"),
).films.map((f) => f.slug);

const urls = [
  { loc: "/", priority: "1.0" },
  { loc: "/work", priority: "0.9" },
  ...slugs.map((s) => ({ loc: `/work/${s}`, priority: "0.8" })),
  { loc: "/contact", priority: "0.6" },
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE}${u.loc}</loc><priority>${u.priority}</priority></url>`).join("\n")}
</urlset>
`;

const out = fileURLToPath(new URL("../public/sitemap.xml", import.meta.url));
writeFileSync(out, xml);
console.log(`sitemap: wrote ${urls.length} URLs to public/sitemap.xml`);
