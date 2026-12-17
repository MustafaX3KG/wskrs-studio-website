import { DurableObject } from "cloudflare:workers";
import { publicContent } from "../releases.mjs";

const json = (data, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
const types = new Set(["image/jpeg", "image/webp", "image/png", "image/gif"]);
class Failure extends Error {
  constructor(status) {
    super();
    this.status = status;
  }
}

// Only this server-side adapter talks to Lovable. Never proxy caller-supplied URLs.
function editor(env, request) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) throw new Failure(403);
  async function get(path, method = "GET") {
    const response = await fetch(env.STUDIO_URL + path, {
      method,
      redirect: "manual",
      signal: AbortSignal.timeout(12000),
      headers: { authorization, apikey: env.STUDIO_KEY },
    });
    if (!response.ok) throw new Failure([401, 403].includes(response.status) ? 403 : 502);
    return response;
  }
  return {
    async verify() {
      if ((await (await get("/rest/v1/rpc/is_studio_editor", "POST")).json()) !== true)
        throw new Failure(403);
    },
    async read() {
      const [draft] = await (
        await get("/rest/v1/studio_drafts?id=eq.website&select=revision,content")
      ).json();
      if (!draft) throw new Failure(409);
      return draft;
    },
    async image(path) {
      if (!/^[0-9a-f-]{36}\/[0-9a-f-]{36}\.(jpg|webp|png|gif)$/i.test(path)) throw new Failure(422);
      const r = await get("/storage/v1/object/authenticated/studio-media/" + path);
      const type = r.headers.get("content-type")?.split(";")[0];
      if (!types.has(type)) throw new Failure(422);
      const bytes = await r.arrayBuffer();
      if (!bytes.byteLength || bytes.byteLength > 10485760) throw new Failure(422);
      return { type, bytes };
    },
  };
}

// One release ledger for this studio. Static assets bypass the ledger entirely.
export class StudioLedger extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS releases (id TEXT PRIMARY KEY, revision INTEGER, at TEXT, content TEXT)",
    );
    this.sql.exec("CREATE TABLE IF NOT EXISTS live (singleton INTEGER PRIMARY KEY, id TEXT)");
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS images (id TEXT, part INTEGER, mime TEXT, bytes BLOB, PRIMARY KEY(id,part))",
    );
  }
  active() {
    return this.sql.exec("SELECT id FROM live WHERE singleton=1").toArray()[0]?.id ?? "none";
  }
  status() {
    const id = this.active();
    if (id === "none") return null;
    const list = this.sql.exec("SELECT id,revision,at FROM releases ORDER BY at DESC").toArray();
    return { ...list.find((r) => r.id === id), archive: list.filter((r) => r.id !== id) };
  }
  current() {
    const row = this.sql
      .exec("SELECT content FROM releases WHERE id=?", this.active())
      .toArray()[0];
    return row ? JSON.parse(row.content) : null;
  }
  // A staged image has no public route until a committed release references it.
  stage(id, type, bytes) {
    this.ctx.storage.transactionSync(() => {
      for (let i = 0; i < bytes.byteLength; i += 512 * 1024)
        this.sql.exec(
          "INSERT INTO images VALUES(?,?,?,?)",
          id,
          i,
          type,
          bytes.slice(i, i + 512 * 1024),
        );
    });
  }
  remove(ids) {
    for (const id of ids) this.sql.exec("DELETE FROM images WHERE id=?", id);
  }
  image(id) {
    const content = this.current();
    if (
      !content ||
      !Object.values(content)
        .flat()
        .some((row) => row.image === "/studio-media/" + id)
    )
      return null;
    const rows = this.sql
      .exec("SELECT mime,bytes FROM images WHERE id=? ORDER BY part", id)
      .toArray();
    return rows.length ? { type: rows[0].mime, parts: rows.map((r) => r.bytes) } : null;
  }
  commit(expected, restore, revision, content) {
    return this.ctx.storage.transactionSync(() => {
      if (this.active() !== expected) return false;
      const id = restore || crypto.randomUUID();
      if (restore) {
        if (!this.sql.exec("SELECT id FROM releases WHERE id=?", restore).toArray().length)
          return false;
      } else
        this.sql.exec(
          "INSERT INTO releases VALUES(?,?,?,?)",
          id,
          revision,
          new Date().toISOString(),
          JSON.stringify(content),
        );
      this.sql.exec("INSERT OR REPLACE INTO live VALUES(1,?)", id);
      return true;
    });
  }
}

async function publish(request, client, ledger) {
  const rev = Number(request.headers.get("x-studio-revision")),
    expected = request.headers.get("x-current-release"),
    restore = request.headers.get("x-restore-release");
  if (!Number.isSafeInteger(rev) || rev < 1 || !expected) throw new Failure(400);
  const snapshot = await client.read();
  if (snapshot.revision !== rev || (await ledger.active()) !== expected) throw new Failure(409);
  const staged = [];
  let committed = false;
  try {
    let content = null;
    if (!restore) {
      try {
        content = publicContent(snapshot.content);
      } catch {
        throw new Failure(422);
      }
      if (JSON.stringify(content).length > 250000) throw new Failure(422);
      for (const row of Object.values(content).flat()) {
        if (!row.image) continue;
        if (row.image.startsWith("media:")) {
          const { type, bytes } = await client.image(row.image.slice(6));
          const id = crypto.randomUUID();
          await ledger.stage(id, type, bytes);
          staged.push(id);
          row.image = "/studio-media/" + id;
        } else if (!/^\/assets\/wskrs\/[\w/-]+\.(webp|jpg|png|gif)$/i.test(row.image))
          throw new Failure(422);
      }
    }
    if ((await client.read()).revision !== rev) throw new Failure(409);
    committed = await ledger.commit(expected, restore, rev, content);
    if (!committed) throw new Failure(409);
    return json(await ledger.status());
  } finally {
    if (!committed && staged.length) await ledger.remove(staged);
  }
}
const escape = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
function page(env, admin, content) {
  const name = admin ? "dashboard" : "site",
    nonce = crypto.randomUUID().replaceAll("-", "");
  const seo = admin
    ? { title: "WSKRS Studio · Sign in", description: "Private studio dashboard" }
    : (content?.SEO[0] ?? {
        title: "WSKRS — Cairo in the Cutting Room",
        description: "Cairo post-production studio",
      });
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><link rel="icon" href="/assets/wskrs/logo-colored.webp"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(seo.title)}</title><meta name="description" content="${escape(seo.description)}"><link rel="stylesheet" href="/studio-static/${name}.css"><div id="${admin ? "root" : "site"}"></div>${admin ? "" : `<script nonce="${nonce}">window.isRelease=true;window.art={};window.studioDraft=${JSON.stringify(content ?? null).replaceAll("<", "\\u003c")}</script>`}<script nonce="${nonce}" type="module" src="/studio-static/${name}.js"></script></html>`;
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Frame-Options": "DENY",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
      ...(admin ? { "X-Robots-Tag": "noindex, nofollow" } : {}),
      "Content-Security-Policy": `default-src 'none'; base-uri 'none'; frame-ancestors 'none'; script-src 'self' 'nonce-${nonce}'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self' data:; connect-src 'self' data: blob: ${admin ? env.STUDIO_URL : ""}; frame-src 'self' blob:; form-action 'none'`,
    },
  });
}
export default {
  async fetch(req, env) {
    try {
      const { pathname: path, origin } = new URL(req.url);
      if (req.method === "GET" && path === "/healthz") return json({ ok: true });
      if (
        req.method === "GET" &&
        (path.startsWith("/studio-static/") || path.startsWith("/assets/wskrs/"))
      ) {
        const type = {
          js: "text/javascript",
          css: "text/css",
          json: "application/json",
          webp: "image/webp",
          jpg: "image/jpeg",
          svg: "image/svg+xml",
          gif: "image/gif",
          png: "image/png",
        }[path.split(".").pop()];
        if (!type) throw new Failure(404);
        const r = await env.ASSETS.fetch(req);
        if (!r.ok) return r;
        const headers = new Headers(r.headers);
        headers.set("Content-Type", type);
        headers.set("X-Content-Type-Options", "nosniff");
        return new Response(r.body, { status: r.status, headers });
      }
      if (req.method === "GET" && ["/admin", "/admin/"].includes(path)) return page(env, true);
      const ledger = env.LEDGER.getByName("wskrs");
      if (path === "/api/status" || path === "/api/publish") {
        if (req.method !== (path === "/api/status" ? "GET" : "POST")) throw new Failure(405);
        if (req.headers.has("origin") && req.headers.get("origin") !== origin)
          throw new Failure(403);
        const client = editor(env, req);
        await client.verify();
        return path === "/api/status"
          ? json(await ledger.status())
          : await publish(req, client, ledger);
      }
      if (req.method !== "GET") throw new Failure(405);
      if (/^\/studio-media\/[a-f0-9-]{36}$/.test(path)) {
        const image = await ledger.image(path.slice(14));
        if (!image) throw new Failure(404);
        return new Response(new Blob(image.parts, { type: image.type }), {
          headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
        });
      }
      if (
        ["/", "/index.html", "/work", "/work/", "/contact", "/contact/"].includes(path) ||
        /^\/(?:work|team)\/[\w%-]+$/.test(path)
      )
        return page(env, false, await ledger.current());
      throw new Failure(404);
    } catch (e) {
      if (!(e instanceof Failure)) console.error("Studio worker request failed",e.name);
      return json({ error: "Request unavailable" }, e instanceof Failure ? e.status : 500);
    }
  },
};
