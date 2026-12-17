export const versionLimit = 20;
export const extraFields = {
  Homepage: "id title visible description image button url",
  Navigation: "title url placement",
  "Website text": "title value",
  "Film gallery": "slug title image usage",
  "Festival logos": "title image",
  "Partner gallery": "title image gallery",
  "Studio news": "title caption url image",
  "Sound credits": "title year",
};
export const fields = {
  ...extraFields,
  Projects: "title slug image format year intro credits contribution selected imdb trailer framing",
  "Featured films": "slug director",
  Services: "title description image snippet",
  Team: "title role bio image founder summary portfolio",
  Collaborations: "title role bio credit gallery",
  Awards: "title slug festival status",
  "About studio": "title description image",
  Contact: "email phone location careers instagram agency",
  Appearance:
    "accent red image background screen text paper scrollDistance hero footer upcoming displayFont bodyFont motion",
  SEO: "title description workTitle workDescription contactTitle contactDescription image",
};
// Explicitly allow only website fields. History and editor metadata never enter releases.
export function publicContent(data) {
  const result = {};
  for (const [section, names] of Object.entries(fields)) {
    const rows = data[section];
    if (section in extraFields && rows === undefined) continue;
    if (!Array.isArray(rows) || (!rows.length && !(section in extraFields)))
      throw Error("Missing section " + section);
    result[section] = rows.map((row) =>
      Object.fromEntries(
        names.split(" ").map((name) => {
          if (
            !(name in row) &&
            ["imdb", "trailer", "snippet", "agency", "instagram"].includes(name)
          )
            return [name, undefined];
          const value = row[name] ?? "";
          if (typeof value !== "string") throw Error("Invalid field in " + section);
          return [name, value];
        }),
      ),
    );
  }
  const slugs = new Set(result.Projects.map((p) => p.slug));
  if (
    slugs.size !== result.Projects.length ||
    result.Projects.some((p) => !p.title.trim() || !p.image || !/^[a-z0-9-]+$/i.test(p.slug))
  )
    throw Error("Give each project a title, unique slug and image before publishing.");
  if ([...result.Awards, ...result["Featured films"]].some((r) => !slugs.has(r.slug)))
    throw Error("Choose a project for every award and featured film.");
  if (result["Film gallery"]?.some((row) => !slugs.has(row.slug)))
    throw Error("Select a film for every gallery image.");
  return result;
}
export function checkpoint(history, content, revision, label) {
  return [{ revision, content, label, at: new Date().toISOString() }, ...history].slice(
    0,
    versionLimit,
  );
}
export async function prepareRelease(data, download) {
  const result = publicContent(data);
  for (const row of Object.values(result).flat()) {
    if (!row.image) continue;
    if (row.image.startsWith("media:")) row.image = await download(row.image.slice(6));
    if (
      !/^\/assets\/wskrs\/[a-z0-9_.\/-]+$/i.test(row.image) &&
      !/^data:image\/(png|jpeg|gif|webp);base64,/i.test(row.image)
    )
      throw Error("Unsupported image for publication.");
  }
  return result;
}
const encode = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");
const escapeHtml = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
export function renderRelease(content, { siteScript, siteStyle, art }) {
  const seo = content.SEO[0];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(seo.title)}</title><meta name="description" content="${escapeHtml(seo.description)}"><style>${siteStyle.replaceAll("/assets/wskrs/grain.svg", art["/assets/wskrs/grain.svg"])}</style></head><body><div id="site"></div><script>window.isRelease=true;window.studioDraft=${encode(publicContent(content))};window.art=${encode(art)}</script><script type="module">${siteScript.replaceAll("</script", "<\\/script")}</script></body></html>`;
}
