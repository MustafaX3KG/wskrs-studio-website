import { loadBundle } from "./Website";
import { useState, useEffect } from "react";
import { Download, Eye, Undo2, Upload } from "lucide-react";
import { bucket } from "./cloud.mjs";
import { prepareRelease, renderRelease, versionLimit } from "./releases.mjs";

async function exportSite(data, session) {
  await loadBundle();
  const content = await prepareRelease(data, async (path) => {
    const { data: blob, error } = await session.client.storage.from(bucket).download(path);
    if (error) throw Error("A private image could not be loaded.");
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(Error("Image conversion failed."));
      reader.readAsDataURL(blob);
    });
  });
  const html = renderRelease(content, { ...window.website, art: window.art });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  a.download = "index.html";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

export function Releases({ session, data, history, revision, onRestore, onPreview }) {
  const [status, setStatus] = useState(null),
    [pending, setPending] = useState(false),
    [message, tell] = useState("");
  const connected = !!session && location.protocol !== "file:" && window.isSecureContext;
  useEffect(() => {
    if (connected)
      session.client.auth
        .getSession()
        .then(({ data }) =>
          fetch("/api/status", {
            cache: "no-store",
            headers: { Authorization: "Bearer " + data.session.access_token },
          }),
        )
        .then(async (res) => {
          if (!res.ok) throw Error();
          const value = await res.json();
          setStatus(value ?? { revision: 0 });
        })
        .catch(() => tell("Publishing service unavailable. You can still export the site."));
  }, [connected, session]);
  async function run(publish, restore) {
    if (pending) return;
    if (
      publish &&
      !confirm(
        (restore ? "Reinstate published revision " : "Publish revision ") +
          (restore?.revision ?? revision) +
          " to " +
          location.origin +
          "? This replaces the current release and makes the content and linked media public.",
      )
    )
      return;
    setPending(true);
    tell("");
    try {
      if (!publish) {
        await exportSite(data, session);
        tell("Download prepared. The exported page includes its images. No site was updated.");
        return;
      }
      const {
        data: { session: auth },
      } = await session.client.auth.getSession();
      if (!auth) throw Error("Please sign in again.");
      const response = await fetch("/api/publish", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + auth.access_token,
          "X-Studio-Revision": String(revision),
          "X-Current-Release": status.id ?? "none",
          ...(restore ? { "X-Restore-Release": restore.id } : {}),
        },
      });
      if (response.status === 409)
        throw Error("The draft changed or a release is in progress. Reload before publishing.");
      if (!response.ok)
        throw Error(
          "Could not confirm publication. Check your account, draft and media, then reload.",
        );
      const active = await response.json();
      setStatus(active);
      tell("Revision " + active.revision + " published to " + location.origin + ".");
    } catch (e) {
      tell(e.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="releases">
      <section className="box">
        <div className="line">
          <h2>Draft · Revision {revision}</h2>
          <button onClick={() => onPreview(null)}>
            <Eye />
            Preview
          </button>
        </div>
        <p>
          {status?.revision ? (
            <a href="/" target="_blank" rel="noreferrer">
              View published revision {status.revision} ↗
            </a>
          ) : status ? (
            "No release on this server yet."
          ) : session ? (
            "Open the dashboard through the publishing service to publish."
          ) : (
            "Offline demo · Downloads stay on your device."
          )}
        </p>
        <p>Exports include all website sections and their images. Draft history stays private.</p>
        <div className="actions">
          {status && (
            <button
              className="gold"
              disabled={pending || status.revision === revision}
              onClick={() => run(true)}
            >
              <Upload />
              {status.revision === revision ? "Published" : "Publish"}
            </button>
          )}
          <button className="outline" disabled={pending} onClick={() => run(false)}>
            <Download />
            Export website
          </button>
        </div>
        <p role="status">{pending ? "Preparing release…" : message}</p>
      </section>
      <section className="box">
        {status?.archive?.length > 0 && (
          <>
            <h2>Previous releases</h2>
            <p>Reinstate an exact public copy without changing the private draft.</p>
            {status.archive.map((v) => (
              <div className="line version" key={v.id}>
                <div>
                  Revision {v.revision}
                  <em>{new Date(v.at).toLocaleString()}</em>
                </div>
                <button disabled={pending} onClick={() => run(true, v)}>
                  <Undo2 />
                  Reinstate release
                </button>
              </div>
            ))}
          </>
        )}
        <h2>Version history</h2>
        <p>
          The last {versionLimit} drafts are kept. Restoring saves a new draft without publishing
          it.
        </p>
        {!history.length && <p>Save an edit to create your first snapshot.</p>}
        {history.map((v) => (
          <div key={v.revision} className="line version">
            <div>
              <strong>
                Revision {v.revision}
                {status?.revision === v.revision ? " · Published" : ""}
              </strong>
              <em>
                Replaced {new Date(v.at).toLocaleString()} · {v.label}
              </em>
            </div>
            <div className="actions">
              <button disabled={pending} onClick={() => onPreview(v)}>
                <Eye />
                Preview
              </button>
              <button
                disabled={pending}
                onClick={() => {
                  if (
                    confirm(
                      "Restore revision " +
                        v.revision +
                        " as a new draft? Your current draft will be saved in history.",
                    )
                  )
                    onRestore(v);
                }}
              >
                <Undo2 />
                Restore
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
