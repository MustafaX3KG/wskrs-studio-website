import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { publisher } from "./publisher.mjs";
import { checkpoint, prepareRelease, renderRelease } from "./releases.mjs";
const sample = () => ({
  Projects: [{ slug: "a", title: "Film", image: "/assets/wskrs/a.jpg", private: "HIDDEN" }],
  "Featured films": [{ slug: "a" }],
  Awards: [{ slug: "a" }],
  Services: [{}],
  Team: [{}],
  Collaborations: [{}],
  "About studio": [{}],
  Contact: [{}],
  Appearance: [{}],
  SEO: [{ title: "Title", description: "<test>" }],
  _versions: [{ note: "HIDDEN" }],
});
const assets = { siteStyle: "", siteScript: "", art: { "/assets/wskrs/grain.svg": "grain" } };
test("history bounded and original snapshots retained", () => {
  let history = [];
  for (let i = 1; i <= 25; i++) history = checkpoint(history, { i }, i, "Edit");
  assert.equal(history.length, 20);
  assert.equal(history.at(-1).content.i, 6);
});
test("exports exclude private fields, encode markup and resolve referenced images only", async () => {
  const draft = sample();
  draft.Team = [{ image: "media:path", title: "</script>" }];
  const copy = await prepareRelease(draft, (path) => {
    assert.equal(path, "path");
    return "data:image/png;base64,AAAA";
  });
  const html = renderRelease(copy, assets);
  assert.doesNotMatch(html, /HIDDEN|media:path|<test>|"title":"<\/script>/);
  assert.match(html, /data:image\/png;base64,AAAA/);
  assert.equal(draft.Team[0].image, "media:path");
});
test("publish, reject stale edits, preserve last release on failure and reinstate", async (t) => {
  const folder = await mkdtemp(join(tmpdir(), "studio-release-"));
  const snapshot = { revision: 1, content: sample() };
  const server = publisher({
    folder,
    admin: "Admin",
    assets,
    authorize(auth) {
      if (auth !== "Bearer editor") throw Error("Unauthorized");
      return {
        read: async () => snapshot,
        download: async () => {
          throw Error("Missing media");
        },
      };
    },
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await rm(folder, { recursive: true, force: true });
  });
  const url = "http://127.0.0.1:" + server.address().port;
  const publish = (rev, current = "none", restore = "", auth = "Bearer editor") =>
    fetch(url + "/api/publish", {
      method: "POST",
      headers: {
        Authorization: auth,
        "X-Studio-Revision": String(rev),
        "X-Current-Release": current,
        "X-Restore-Release": restore,
      },
    });
  const page = async () => (await fetch(url)).text();
  assert.equal((await fetch(url)).status, 404);
  assert.equal((await publish(1, "none", "", "")).status, 403);
  const first = await (await publish(1)).json();
  assert.equal(first.revision, 1);
  const original = await page();
  assert.match(original, /Film/);
  snapshot.revision = 2;
  assert.equal((await publish(1, first.id)).status, 409);
  assert.equal((await publish(2)).status, 409);
  snapshot.content.Team[0].image = "media:missing";
  assert.equal((await publish(2, first.id)).status, 500);
  assert.equal(await page(), original);
  snapshot.content = sample();
  snapshot.content.Projects[0].title = "Second";
  const second = await (await publish(2, first.id)).json();
  assert.match(await page(), /Second/);
  assert.equal((await publish(2, second.id, first.id)).status, 200);
  assert.equal(await page(), original);
  assert.equal((await fetch(url + "/api/status")).status, 403);
});
test("publish edited site sections and gallery images without private fields", async () => {
  const draft = sample();
  draft.Homepage = [
    {
      title: "Screening",
      id: "custom-one",
      visible: "Yes",
      image: "media:screening",
      private: "hidden",
    },
  ];
  draft["Film gallery"] = [{ title: "Frame", slug: "a", usage: "Gallery", image: "media:still" }];
  draft["Festival logos"] = [];
  draft["Website text"] = [{ title: "Menu", value: "Browse" }];
  draft.Projects[0].trailer = "https://example.com/video";
  draft.Services[0].snippet = "Sound design";
  const result = await prepareRelease(
    draft,
    async (path) => "data:image/png;base64," + Buffer.from(path).toString("base64"),
  );
  assert.match(result["Film gallery"][0].image, /^data:image/);
  assert.equal(result.Homepage[0].private, undefined);
  assert.deepEqual(result["Festival logos"], []);
  assert.equal(result["Website text"][0].value, "Browse");
  assert.equal(result.Services[0].snippet, "Sound design");
  assert.equal(result.Projects[0].trailer, draft.Projects[0].trailer);
  draft["Film gallery"][0].slug = "missing";
  await assert.rejects(prepareRelease(draft), /gallery image/);
});
