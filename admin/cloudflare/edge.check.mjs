import { test } from "node:test";
import assert from "node:assert/strict";
import { runtime } from "./local.mjs";
import { mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

test("Worker enforces editorial access, protects private media, preserves and restores releases across restarts", async () => {
  const storage = await mkdtemp(join(tmpdir(), "wskrs-ledger-"));
  const image =
    "media:11111111-1111-1111-1111-111111111111/22222222-2222-2222-2222-222222222222.webp";
  let revision = 1,
    broken = false;
  const fixture = async (req) => {
    const path = new URL(req.url).pathname;
    if (path.endsWith("/is_studio_editor"))
      return Response.json(req.headers.get("authorization") === "Bearer editor");
    if (path.endsWith("studio_drafts"))
      return Response.json([
        {
          revision,
          content: {
            Projects: [
              {
                slug: "sample",
                image: revision === 1 || broken ? image : "/assets/wskrs/logo-white.webp",
                title: "Cut " + revision,
              },
            ],
            Awards: [{ slug: "sample" }],
            "Featured films": [{ slug: "sample" }],
            Services: [{}],
            Team: [{}],
            Collaborations: [{}],
            "About studio": [{}],
            Contact: [{}],
            Appearance: [{}],
            SEO: [{ title: "Cut " + revision }],
            _versions: [{ note: "PRIVATE" }],
          },
        },
      ]);
    if (path.includes("/storage/") && !broken)
      return new Response(new Uint8Array(660000), { headers: { "Content-Type": "image/webp" } });
    return new Response(null, { status: 404 });
  };
  let mf = runtime({ fixture, storage });
  const request = (path, init) => mf.dispatchFetch("http://localhost" + path, init);
  const publish = (id = "none", restore = "", rev = revision) =>
    request("/api/publish", {
      method: "POST",
      headers: {
        Authorization: "Bearer editor",
        "x-studio-revision": String(rev),
        "x-current-release": id,
        "x-restore-release": restore,
      },
    });
  try {
    assert.equal((await request("/api/status")).status, 403);
    assert.equal(
      (await request("/api/status", { headers: { Authorization: "Bearer other" } })).status,
      403,
    );
    assert.equal((await request("/publisher.json")).status, 404);
    assert.equal((await request("/")).status, 200);
    const results = await Promise.all([publish(), publish()]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
    const first = await results.find((r) => r.ok).json();
    const html = await (await request("/")).text();
    assert.doesNotMatch(html, /PRIVATE|media:1111/);
    const path = html.match(/\/studio-media\/[a-f0-9-]{36}/)[0];
    assert.equal((await (await request(path)).arrayBuffer()).byteLength, 660000);
    revision = 2;
    assert.equal((await publish(first.id, "", 1)).status, 409);
    broken = true;
    assert.equal((await publish(first.id)).status, 502);
    broken = false;
    const second = await (await publish(first.id)).json();
    assert.equal(second.revision, 2);
    assert.equal((await request(path)).status, 404);
    await mf.dispose();
    mf = runtime({ fixture, storage });
    assert.match(await (await request("/")).text(), /Cut 2/);
    assert.equal((await publish(second.id, first.id)).status, 200);
    assert.match(await (await request("/")).text(), /Cut 1/);
    assert.equal((await request(path)).status, 200);
  } finally {
    await mf.dispose();
    await rm(storage, { recursive: true, force: true });
  }
});
