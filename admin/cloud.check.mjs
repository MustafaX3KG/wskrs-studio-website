import { test } from "node:test";
import assert from "node:assert/strict";
import { loadOrImport, readDraft, writeDraft, upload, limit } from "./cloud.mjs";
test("denied editors never read data", async () => {
  await assert.rejects(readDraft({ rpc: async () => ({ data: false }) }, {}), /access/);
});
function db() {
  let row;
  return {
    rpc: async () => ({ data: true }),
    from() {
      let filters = {},
        payload,
        insert = false;
      return {
        insert(x) {
          insert = true;
          payload = x;
          return this;
        },
        update(x) {
          payload = x;
          return this;
        },
        select() {
          return this;
        },
        eq(k, v) {
          filters[k] = v;
          return this;
        },
        async maybeSingle() {
          if (insert && row) return { error: { code: "23505" } };
          if (!insert && Object.entries(filters).some(([k, v]) => row?.[k] !== v))
            return { data: null };
          if (payload) row = { ...row, ...payload };
          return { data: row };
        },
      };
    },
  };
}
test("first save and updates detect other editors without clobbering changes", async () => {
  const client = db(),
    initial = { Projects: [] };
  assert.equal((await readDraft(client, initial)).revision, 0);
  assert.equal(await writeDraft(client, initial, 0), 1);
  await assert.rejects(writeDraft(client, initial, 0), /Another editor/);
  const next = { Projects: [{ title: "East of Noon" }] };
  assert.equal(await writeDraft(client, next, 1), 2);
  await assert.rejects(writeDraft(client, initial, 1), /Another editor/);
  assert.deepEqual((await readDraft(client, initial)).content, next);
});
test("reject incompatible snapshots", async () => {
  const client = db();
  await writeDraft(client, {}, 0);
  await assert.rejects(readDraft(client, { Projects: [] }), /Incompatible/);
});
test("private media is type and size limited with unique editor paths", async () => {
  const client = {
    storage: {
      from(bucket) {
        assert.equal(bucket, "studio-media");
        return {
          upload: async (path, file, options) => {
            assert.equal(options.upsert, false);
            return { error: null };
          },
        };
      },
    },
  };
  for (const file of [
    { type: "image/svg+xml", size: 100 },
    { type: "image/png", size: limit + 1 },
  ]) {
    await assert.rejects(upload(client, file, "editor"), /10 MB/);
  }
  assert.match(
    await upload(client, { type: "image/webp", size: 1024 }, "editor"),
    /^media:editor\/[a-f0-9-]+\.webp$/,
  );
});

test("parallel first logins seed one draft and preserve later edits", async () => {
  const client = db(),
    initial = { Projects: [{ title: "Initial" }] };
  const results = await Promise.all([loadOrImport(client, initial), loadOrImport(client, initial)]);
  assert.deepEqual(
    results.map((r) => r.revision),
    [1, 1],
  );
  const next = { Projects: [{ title: "Studio edit" }] };
  await writeDraft(client, next, 1);
  assert.deepEqual(await loadOrImport(client, initial), { content: next, revision: 2 });
});
test("legacy drafts keep existing rows when new dashboard sections are introduced", async () => {
  const client = db();
  const content = { Projects: [{ title: "Original film", slug: "film" }] };
  await writeDraft(client, content, 0);
  const initial = {
    Projects: [],
    Homepage: [{ title: "Studio" }],
    "Film gallery": [{ slug: "film" }],
  };
  assert.deepEqual((await readDraft(client, initial)).content, content);
  const empty = { ...content, "Film gallery": [] };
  await writeDraft(client, empty, 1);
  assert.deepEqual((await readDraft(client, initial)).content, empty);
});
