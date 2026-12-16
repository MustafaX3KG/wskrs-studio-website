import { useEffect, useState } from "react";
import { bucket } from "./cloud.mjs";
// The hosted admin loads the offline art bundle only for previews and exports.
let loading;
export async function loadBundle() {
  if (window.website) return;
  loading ??= Promise.all(
    ["site.js", "site.css", "images-0.json", "images-1.json"].map(async (name) => {
      const res = await fetch("/studio-static/" + name);
      if (!res.ok) throw Error("Unable to load the website bundle.");
      return name.endsWith(".json") ? res.json() : res.text();
    }),
  )
    .then(([siteScript, siteStyle, first, second]) => {
      Object.assign(window.art, first, second);
      window.website = { siteScript, siteStyle };
    })
    .finally(() => {
      loading = null;
    });
  await loading;
}
async function buildDocument(data, session) {
  await loadBundle();
  const draft = structuredClone(data);
  await Promise.all(
    Object.values(draft)
      .flat()
      .map(async (row) => {
        if (!row.image?.startsWith("media:")) return;
        const { data: blob, error } = await session.client.storage
          .from(bucket)
          .download(row.image.slice(6));
        if (error) throw Error("A private image failed to load. Reopen the preview to retry.");
        row.image = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }),
  );
  const { siteStyle, siteScript } = window.website;
  const style = siteStyle.replaceAll(
    "/assets/wskrs/grain.svg",
    window.art["/assets/wskrs/grain.svg"],
  );
  const nonce = document.querySelector("script[nonce]")?.nonce ?? "";
  const safe = JSON.stringify(draft).replaceAll("<", "\\u003c");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="description"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; font-src data:; script-src 'unsafe-inline'; connect-src data: blob:"><style>${style}</style></head><body><div id="site"></div><script nonce="${nonce}">window.studioDraft=${safe};window.art=${JSON.stringify(window.art)}</script><script nonce="${nonce}" type="module">${siteScript.replaceAll("</script", "<\\/script")}</script></body></html>`;
}
export function Website({ data, phone, session }) {
  const [html, set] = useState(""),
    [error, fail] = useState("");
  useEffect(() => {
    let active = true;
    buildDocument(data, session)
      .then((doc) => {
        if (active) set(doc);
      })
      .catch(() => {
        if (active)
          fail("Unable to prepare the preview. Check access to private media and try again.");
      });
    return () => {
      active = false;
    };
  }, [data, session]);
  return html ? (
    <iframe
      className={phone ? "site mobile" : "site"}
      title="Studio website"
      sandbox="allow-scripts"
      srcDoc={html}
    />
  ) : (
    <p>{error || "Preparing website…"}</p>
  );
}
