import { build } from "vite";
import tw from "@tailwindcss/vite";
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
const read = (p) => readFileSync(p, "utf8");
const demo = process.argv.includes("--demo");
const local = existsSync("admin/browser.local") ? JSON.parse(read("admin/browser.local")) : {};
const url = process.env.WSKRS_SUPABASE_URL || local.url || "",
  key = process.env.WSKRS_PUBLISHABLE_KEY || local.key || "";
if (!demo && (url || key)) {
  if (
    !/^https:\/\/(?:[a-z0-9]+\.supabase\.co|[a-z0-9-]+\.lovable\.cloud)$/.test(url) ||
    !/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key)
  )
    throw Error("Expected a Lovable Cloud or Supabase URL and public publishable key");
}
const config = demo ? { demo } : { url, key };
const website = await build({
  configFile: false,
  mode: "studio-preview",
  publicDir: resolve("public"),
  resolve: { alias: { "@": resolve("src") } },
  esbuild: { jsx: "automatic" },
  plugins: [tw()],
  build: {
    write: false,
    copyPublicDir: false,
    assetsInlineLimit: 10000000,
    cssCodeSplit: false,
    rollupOptions: { input: resolve("admin/site.jsx"), output: { codeSplitting: false } },
  },
});
const siteScript = website.output.find((x) => x.isEntry).code;
const siteStyle = website.output.find(
  (x) => x.fileName.endsWith(".css") && x.source.includes(".cinema"),
).source;
for (const selector of [".film-track", ".member-bio", ".partner-layout", ".service-scene", ".work-grid"]) {
  if (!siteStyle.includes(selector)) throw Error("Missing website styles for " + selector);
}
const output = await build({
  configFile: false,
  publicDir: false,
  esbuild: { jsx: "automatic" },
  build: { write: false, rollupOptions: { input: resolve("admin/dashboard.jsx") } },
});
const js = output.output.find((x) => x.isEntry).code;
const assets = {};
for (const name of readdirSync("public/assets/wskrs", { recursive: true })) {
  const file = name.replaceAll("\\", "/");
  const type = { jpg: "jpeg", gif: "gif", png: "png", webp: "webp", svg: "svg+xml" }[
    file.split(".").pop()
  ];
  if (type)
    assets["/assets/wskrs/" + file] =
      "data:image/" + type + ";base64," + readFileSync("public/assets/wskrs/" + file, "base64");
}
const bundle = JSON.stringify({ siteScript, siteStyle }).replaceAll("<", "\\u003c");
mkdirSync("admin/dist", { recursive: true });
writeFileSync(
  demo ? "admin/dist/demo.html" : "admin/dist/index.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>WSKRS • Studio dashboard</title><style>${read("admin/dashboard.css")}</style><div id="root"></div><script>window.website=${bundle};window.studioConfig=${JSON.stringify(config)};window.art=${JSON.stringify(assets)}</script><script type="module">${js.replaceAll("</script", "<\\/script")}</script></html>`,
);

if (!demo)
  writeFileSync(
    "admin/dist/publisher.json",
    JSON.stringify({ ...config, siteScript, siteStyle, art: assets }),
  );

if (!demo && url && key) {
  const root = "admin/dist/edge";
  const dir = root + "/studio-static";
  mkdirSync(dir, { recursive: true });
  cpSync("public/assets/wskrs", root + "/assets/wskrs", { recursive: true });
  const packs = [{}, {}],
    sizes = [0, 0];
  for (const [file, value] of Object.entries(assets)) {
    const i = sizes[0] <= sizes[1] ? 0 : 1;
    packs[i][file] = value;
    sizes[i] += value.length;
  }
  for (const [i, pack] of packs.entries())
    writeFileSync(dir + "/images-" + i + ".json", JSON.stringify(pack));
  writeFileSync(dir + "/site.js", siteScript);
  writeFileSync(dir + "/site.css", siteStyle);
  writeFileSync(dir + "/dashboard.css", read("admin/dashboard.css"));
  writeFileSync(
    dir + "/dashboard.js",
    "window.studioConfig=" +
      JSON.stringify(config) +
      ';window.art={"/assets/wskrs/logo-colored.webp":"/assets/wskrs/logo-colored.webp"};' +
      js,
  );
  writeFileSync("admin/dist/edge-config.json", JSON.stringify(config));
}
