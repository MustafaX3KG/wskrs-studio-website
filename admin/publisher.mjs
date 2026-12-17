import { createServer } from "node:http";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { randomUUID, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { prepareRelease, renderRelease } from "./releases.mjs";
import { readGate, verifyPasscode } from "./passcode.mjs";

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

export function publisher({ folder, admin, assets, authorize, gateFile }) {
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
    const setCookie = (value) => res.setHeader("Set-Cookie", value);
    try {
      const path = new URL(req.url, "http://localhost").pathname;
      const passcode = gateFile && (await readGate(gateFile));
      const gated = Boolean(passcode?.hash);

      // POST /api/enter checks the local passcode and grants the entry cookie.
      if (req.method === "POST" && path === "/api/enter") {
        let raw = "";
        for await (const chunk of req) raw += chunk;
        let attempt = "";
        try {
          attempt = JSON.parse(raw).passcode ?? "";
        } catch {
          attempt = "";
        }
        if (!gated || !verifyPasscode(String(attempt), passcode)) {
          if (attempt) await new Promise((r) => setTimeout(r, 400));
          return send(401, "{}");
        }
        setCookie(
          "studio-entered=" + randomBytes(16).toString("hex") +
            "; Max-Age=43200; Path=/; HttpOnly; SameSite=Strict",
        );
        return send(200, "{}");
      }

      // When a passcode is set, everything requires the entry cookie.
      if (gated) {
        const cookie = req.headers.cookie || "";
        if (!/(?:^|;\s*)studio-entered=[^;]+(?:;|$)/.test(cookie)) return send(401, "{}");
      }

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
            !/^\/(?:work|team)\/[\w%-]+$/.test(path))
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
  const gateFile = fileURLToPath(new URL("./local-auth.json", import.meta.url));
  const gate = await readGate(gateFile);
  const server = publisher({
    folder:
      process.env.WSKRS_RELEASE_DIR || fileURLToPath(new URL("./releases.local/", import.meta.url)),
    admin: await readFile(join(dist, "index.html")),
    assets: config,
    authorize: (auth) => editor(config, auth),
    gateFile,
  });
  server.listen(Number(process.env.PORT || 4179), "127.0.0.1", () => {
    const port = server.address().port;
    console.log("Studio publisher running at http://127.0.0.1:" + port + "/admin/");
    if (gate?.hash) console.log("Passcode protection is ON for this dashboard.");
    else console.log("No local passcode set — run: node admin/passcode.mjs <new-passcode>");
  });
}
