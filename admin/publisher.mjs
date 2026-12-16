import { createServer } from "node:http";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { prepareRelease, renderRelease } from "./releases.mjs";

export function editor(config, authorization) {
  if (!authorization?.startsWith("Bearer ")) throw Error("Unauthorized");
  const client = createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: authorization } },
  });
  return {
    async read() {
      const access = await client.rpc("is_studio_editor");
      if (access.error || access.data !== true) throw Error("Unauthorized");
      const { data, error } = await client
        .from("studio_drafts")
        .select("revision,content")
        .eq("id", "website")
        .single();
      if (error || !data) throw Error("Draft unavailable");
      return data;
    },
    async download(path) {
      const { data, error } = await client.storage.from("studio-media").download(path);
      if (error) throw Error("Media unavailable");
      return (
        "data:" + data.type + ";base64," + Buffer.from(await data.arrayBuffer()).toString("base64")
      );
    },
  };
}
export function publisher({ folder, admin, assets, authorize }) {
  let publishing = false;
  const current = join(folder, "current.json");
  const readActive = async () =>
    JSON.parse(
      await readFile(current, "utf8").catch((e) => {
        if (e.code === "ENOENT") return "null";
        throw e;
      }),
    );
  return createServer(async (req, res) => {
    res.setHeader("X-Frame-Options", "DENY");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const send = (status, body, type = "application/json") => {
      res.writeHead(status, { "Content-Type": type });
      res.end(body);
    };
    try {
      const path = new URL(req.url, "http://localhost").pathname;
      if (req.method === "GET") {
        if (path === "/admin/" || path === "/admin")
          return send(200, admin, "text/html; charset=utf-8");
        const active = await readActive();
        if (path === "/api/status") {
          await authorize(req.headers.authorization).read();
          return send(200, JSON.stringify(active));
        }
        if (
          !active ||
          (!["/", "/index.html", "/work", "/contact"].includes(path) &&
            !/^\/work\/[\w-]+$/.test(path))
        )
          return send(404, "No release available.", "text/plain");
        return send(
          200,
          await readFile(join(folder, active.id + ".html")),
          "text/html; charset=utf-8",
        );
      }
      if (req.method !== "POST" || path !== "/api/publish") return send(404, "{}");
      const expected = Number(req.headers["x-studio-revision"]);
      if (!Number.isSafeInteger(expected) || expected < 1) return send(400, "{}");
      if (publishing) return send(409, "{}");
      publishing = true;
      try {
        const client = authorize(req.headers.authorization);
        const snapshot = await client.read();
        if (snapshot.revision !== expected) return send(409, "{}");
        const active = await readActive();
        if ((active?.id ?? "none") !== req.headers["x-current-release"]) return send(409, "{}");
        const archive = active
          ? [{ id: active.id, revision: active.revision, at: active.at }, ...active.archive]
          : [];
        const restore = req.headers["x-restore-release"];
        let entry;
        if (restore) {
          const match = archive.find((row) => row.id === restore);
          if (!match) return send(404, "{}");
          await readFile(join(folder, match.id + ".html"));
          entry = { ...match, archive: archive.filter((row) => row.id !== restore) };
        } else {
          const data = await prepareRelease(snapshot.content, (p) => client.download(p));
          const html = renderRelease(data, assets);
          entry = { id: randomUUID(), revision: expected, at: new Date().toISOString(), archive };
          await mkdir(folder, { recursive: true });
          await writeFile(join(folder, entry.id + ".html"), html, { flag: "wx" });
        }
        if ((await client.read()).revision !== expected) return send(409, "{}");
        const tmp = join(folder, entry.id + ".tmp");
        await writeFile(tmp, JSON.stringify(entry));
        await rename(tmp, current);
        return send(200, JSON.stringify(entry));
      } finally {
        publishing = false;
      }
    } catch (e) {
      send(e.message === "Unauthorized" ? 403 : 500, "{}");
    }
  });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dist = fileURLToPath(new URL("./dist/", import.meta.url));
  const config = JSON.parse(await readFile(join(dist, "publisher.json"), "utf8"));
  if (!config.url || !config.key)
    throw Error("Build the dashboard with browser configuration first.");
  const server = publisher({
    folder:
      process.env.WSKRS_RELEASE_DIR || fileURLToPath(new URL("./releases.local/", import.meta.url)),
    admin: await readFile(join(dist, "index.html")),
    assets: config,
    authorize: (auth) => editor(config, auth),
  });
  server.listen(Number(process.env.PORT || 4179), "127.0.0.1", () =>
    console.log(
      "Studio publisher running at http://127.0.0.1:" + server.address().port + "/admin/",
    ),
  );
}
