import { useState, useEffect } from "react";
import { clientFor, loadOrImport, bucket } from "./cloud.mjs";
const client = clientFor(window.studioConfig);
export function Workspace({ children, initial }) {
  const [session, setSession] = useState(null),
    [error, fail] = useState(""),
    [pending, wait] = useState(false);
  useEffect(() => {
    if (!client) return;
    const { data } = client.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") setSession(null);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function signIn(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    wait(true);
    fail("");
    try {
      const { data, error } = await client.auth.signInWithPassword({
        email: form.get("email").trim(),
        password: form.get("password"),
      });
      if (error) throw Error("Sign-in failed. Check your email and password.");
      const snapshot = await loadOrImport(client, initial);
      setSession({
        client,
        user: data.user,
        ...snapshot,
        logout: () => {
          setSession(null);
          client.auth.signOut({ scope: "local" });
        },
      });
    } catch (e) {
      fail(e.message);
      await client.auth.signOut({ scope: "local" });
    } finally {
      wait(false);
    }
  }
  if (session) return children(session);
  return (
    <div className="gate">
      <form className="box" onSubmit={signIn}>
        <img width="136" src={window.art["/assets/wskrs/logo-colored.webp"]} alt="WSKRS" />
        <h1>Studio sign in</h1>
        <p>
          {client
            ? "Use your studio editor account."
            : "Cloud setup pending. Sign-in is disabled until the studio backend is connected."}
        </p>
        <fieldset disabled={pending || !client}>
          <label>
            Email
            <input type="email" name="email" required autoComplete="username" />
          </label>
          <label>
            Password
            <input type="password" name="password" required autoComplete="current-password" />
          </label>
          <button className="gold">{pending ? "Checking access…" : "Sign in"}</button>
        </fieldset>
        {error && <p role="alert">{error}</p>}
      </form>
    </div>
  );
}

export function Picture({ src, alt = "" }) {
  const [loaded, set] = useState(null);
  useEffect(() => {
    if (!src?.startsWith("media:") || !client) return;
    let active = true,
      url;
    client.storage
      .from(bucket)
      .download(src.slice(6))
      .then(({ data, error }) => {
        if (!active) return;
        if (!error) url = URL.createObjectURL(data);
        set({ src, url });
      });
    return () => {
      active = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [src]);
  const source = src?.startsWith("media:")
    ? loaded?.src === src
      ? loaded.url
      : null
    : window.art[src] ||
      (src?.startsWith("data:image/") || src?.startsWith("/assets/wskrs/") ? src : null);
  return source ? (
    <img src={source} alt={alt} />
  ) : (
    <span>{loaded?.src === src ? "Image unavailable" : "…"}</span>
  );
}
