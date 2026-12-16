import { createRequire } from "node:module";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
const { Miniflare, convertV4MiniflareOptions } = createRequire(import.meta.url)("miniflare");
export function runtime({ port = 0, fixture, storage = false } = {}) {
  const config = JSON.parse(readFileSync("admin/dist/edge-config.json", "utf8"));
  const root = resolve("admin/dist/edge");
  return new Miniflare(
    convertV4MiniflareOptions({
      host: "127.0.0.1",
      port,
      compatibilityDate: "2026-12-01",
      modulesRoot: resolve("admin"),
      modules: ["cloudflare/worker.mjs", "releases.mjs"].map((file) => ({
        type: "ESModule",
        path: resolve("admin", file),
      })),
      bindings: {
        STUDIO_URL: fixture ? "https://studio.invalid" : config.url,
        STUDIO_KEY: fixture ? "test" : config.key,
      },
      durableObjects: { LEDGER: { className: "StudioLedger", useSQLite: true } },
      resourcePersistencePath: storage || undefined,
      serviceBindings: { ASSETS: { disk: { path: root, writable: false } } },
      ...(fixture ? { outboundService: fixture } : {}),
    }),
  );
}
if (process.argv[1] === createRequire(import.meta.url).resolve("./local.mjs")) {
  const mf = runtime({
    port: Number(process.env.PORT ?? 4180),
    storage: resolve("admin/releases.local/edge"),
  });
  console.log("Local Worker:", (await mf.ready).origin);
}
