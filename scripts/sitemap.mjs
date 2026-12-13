// Generates public/sitemap.xml from the project list. Runs before each build.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

// Keep in sync with src/components/wskrs/data.ts (importing TS from node is not set up).
const SITE = "https://wskrs.studio";
const slugs = [
  "madonna",
  "the-matchmaker",
  "lift-like-a-girl",
  "east-of-noon",
  "19b",
  "jai-le-cafard",
];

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
