import { extraFields } from "./releases.mjs";
import { createClient } from "@supabase/supabase-js";

export const bucket = "studio-media";
export const limit = 10 * 1024 * 1024;
const extensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export function clientFor({ url, key }, passwordLink = false) {
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, detectSessionInUrl: passwordLink },
  });
}

export async function readDraft(client, initial) {
  const access = await client.rpc("is_studio_editor");
  if (access.error || access.data !== true)
    throw Error("This account does not have studio access.");
  const { data, error } = await client
    .from("studio_drafts")
    .select("content,revision")
    .eq("id", "website")
    .maybeSingle();
  if (error) throw Error("Unable to load the studio draft. Try signing in again.");
  if (!data) return { content: initial, revision: 0 };
  if (
    !Number.isSafeInteger(data.revision) ||
    data.revision < 1 ||
    !Object.keys(initial).every(
      (k) =>
        (k in extraFields && data.content?.[k] === undefined) ||
        (Array.isArray(data.content?.[k]) &&
          (k in extraFields || !initial[k].length || data.content[k].length > 0) &&
          data.content[k].every(
            (row) =>
              row &&
              typeof row === "object" &&
              Object.values(row).every((v) => typeof v === "string"),
          )),
    ) ||
    ["Featured films", "Awards"].some(
      (k) =>
        k in initial &&
        !data.content[k]?.every((f) => data.content.Projects.some((p) => p.slug === f.slug)),
    )
  )
    throw Error("Incompatible studio draft. No changes were made.");
  const { _versions, ...content } = data.content;
  return {
    content,
    revision: data.revision,
    ...(Array.isArray(_versions) ? { history: _versions } : {}),
  };
}

export async function writeDraft(client, content, revision) {
  const table = client.from("studio_drafts");
  const mutation =
    revision === 0
      ? table.insert({ id: "website", content, revision: 1 })
      : table
          .update({ content, revision: revision + 1 })
          .eq("id", "website")
          .eq("revision", revision);
  const { data, error } = await mutation.select("revision").maybeSingle();
  if (error?.code === "23505" || (!error && !data))
    throw Error("Another editor saved changes. Copy your edits, then reload before trying again.");
  if (error || data.revision !== revision + 1)
    throw Error("Draft save could not be confirmed. Reload to check the latest version.");
  return data.revision;
}

export async function upload(client, file, userId) {
  const ext = extensions[file.type];
  if (!ext || !file.size || file.size > limit)
    throw Error("Choose a JPEG, PNG, GIF or WebP image up to 10 MB.");
  const path = userId + "/" + crypto.randomUUID() + "." + ext;
  const { error } = await client.storage
    .from(bucket)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) throw Error("Private upload failed. Check your connection and editor access.");
  return "media:" + path;
}

export async function loadOrImport(client, initial) {
  const current = await readDraft(client, initial);
  if (current.revision) return current;
  try {
    return { content: initial, revision: await writeDraft(client, initial, 0) };
  } catch (error) {
    // A concurrent first login may have inserted the draft before us.
    const winner = await readDraft(client, initial);
    if (winner.revision) return winner;
    throw error;
  }
}
