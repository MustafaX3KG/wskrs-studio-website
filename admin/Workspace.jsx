import { useState, useEffect } from "react";
import { clientFor, loadOrImport, bucket } from "./cloud.mjs";
const linkType = new URLSearchParams(window.location.hash.slice(1)).get("type");
const passwordLink = ["invite", "recovery"].includes(linkType) || /[#&]error=/.test(location.hash);
const client = clientFor(window.studioConfig, passwordLink);
export function Workspace({ children, initial }) {
  const [factor, setFactor] = useState(null);
  const [session, setSession] = useState(null),
    [error, fail] = useState(""),
    [pending, wait] = useState(false),
    [mode, setMode] = useState("form"),
    [note, setNote] = useState(""),
    [gate, setGate] = useState("checking"),
    [file, setFile] = useState(window.location.pathname.startsWith("/admin"));
  useEffect(() => {
    // Detect the local passcode gate when served by the publisher.
    if (!file || window.studioConfig.demo) return;
    fetch(window.location, { method: "GET", cache: "no-store" })
      .then((r) => setGate(r.status === 401 ? "locked" : "open"))
      .catch(() => setGate("open"));
  }, [file]);
  useEffect(() => {
    if (!client) return;
    // Initialization can finish before React subscribes to PASSWORD_RECOVERY.
    let mounted = true;
    if (passwordLink) {
      client.auth.getSession().then(({ data }) => {
        if (!mounted) return;
        history.replaceState(history.state, "", location.pathname + location.search);
        if (data.session && ["invite", "recovery"].includes(linkType)) {
          setMode("recovery");
        } else {
          setMode("reset");
          fail("This link is invalid or expired. Request a new email and open the latest link.");
        }
      });
    }
    const { data } = client.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") {
        setFactor(null);
        setSession(null);
      }
    });
    return () => {
      mounted = false;
      data.subscription.unsubscribe();
    };
  }, []);
  async function enter(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    wait(true);
    fail("");
    try {
      const res = await fetch("/api/enter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode: form.get("passcode") }),
      });
      if (!res.ok) throw Error("That passcode is not right.");
      setGate("open");
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  async function requireCode(recovery = false) {
    const mfa = client.auth.mfa;
    const { data, error } = await mfa.listFactors();
    if (error) throw Error("Could not check two-step verification. Please retry.");
    let entry = data.totp.find((item) => item.status === "verified");
    if (!entry && recovery) return false;
    if (!entry) {
      for (const item of data.all.filter(
        (f) => f.factor_type === "totp" && f.status === "unverified",
      )) {
        await mfa.unenroll({ factorId: item.id });
      }
      const result = await mfa.enroll({ factorType: "totp", issuer: "WSKRS Studio" });
      if (result.error)
        throw Error("Authenticator setup unavailable. Contact the studio administrator.");
      entry = result.data;
    }
    // Never let an enrollment secret become a relative URL or reach access logs.
    let qr = entry.totp?.qr_code;
    if (qr) {
      if (qr.startsWith("data:image/svg+xml;utf-8,")) qr = qr.slice(qr.indexOf(",") + 1);
      if (qr.trimStart().startsWith("<"))
        qr = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(qr);
      if (!qr.startsWith("data:image/")) throw Error("Invalid authenticator setup image.");
    }
    setFactor({ id: entry.id, qr, recovery });
    return true;
  }
  async function verify(event) {
    event.preventDefault();
    wait(true);
    fail("");
    try {
      const code = new FormData(event.currentTarget).get("code");
      const result = await client.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
      if (result.error) throw Error("Verification failed. Try a fresh code or sign in again.");
      if (factor.recovery) {
        await updatePassword(factor.password);
      } else {
        const { data, error } = await client.auth.getUser();
        if (error) throw Error("Please sign in again.");
        const snapshot = await loadOrImport(client, initial);
        setSession({ client, user: data.user, ...snapshot, logout: cancel });
      }
      setFactor(null);
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  async function cancel() {
    setSession(null);
    setFactor(null);
    setMode("form");
    fail("");
    await client.auth.signOut({ scope: "local" });
  }
  async function signIn(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    wait(true);
    fail("");
    try {
      const { error } = await client.auth.signInWithPassword({
        email: form.get("email").trim(),
        password: form.get("password"),
      });
      if (error) throw Error("Sign-in failed. Check your email and password.");
      await requireCode();
    } catch (e) {
      fail(e.message);
      await client.auth.signOut({ scope: "local" });
    } finally {
      wait(false);
    }
  }
  if (session) return children(session);
  async function sendReset(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    wait(true);
    fail("");
    setNote("");
    try {
      const { error } = await client.auth.resetPasswordForEmail(form.get("email").trim(), {
        redirectTo: window.location.origin + window.location.pathname,
      });
      if (error) throw Error("Could not send the reset email. Try again.");
      setNote(
        "Reset link sent. Open the latest email from the studio backend and follow it — it returns here to set a new password.",
      );
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  async function setNewPassword(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirm")) {
      fail("The two passwords do not match.");
      return;
    }
    wait(true);
    fail("");
    try {
      if (await requireCode(true)) {
        setFactor((value) => ({ ...value, password: form.get("password") }));
        return;
      }
      await updatePassword(form.get("password"));
    } catch (e) {
      fail(e.message);
    } finally {
      wait(false);
    }
  }
  async function updatePassword(password) {
    const { error } = await client.auth.updateUser({ password });
    if (error) throw Error("Could not set the password. Ask for a fresh reset link.");
    setMode("form");
    setNote("Password updated. Sign in with your email and new password.");
    await client.auth.signOut({ scope: "local" });
  }
  if (gate === "locked")
    return (
      <div className="gate">
        <form className="box" onSubmit={enter}>
          <img width="136" src={window.art["/assets/wskrs/logo-colored.webp"]} alt="WSKRS" />
          <h1>Studio dashboard</h1>
          <p>This dashboard is protected by a passcode.</p>
          <fieldset disabled={pending}>
            <label>
              Passcode
              <input type="password" name="passcode" required autoComplete="current-password" />
            </label>
            <button className="gold">{pending ? "Checking…" : "Enter"}</button>
          </fieldset>
          {error && <p role="alert">{error}</p>}
        </form>
      </div>
    );
  if (gate === "checking" && file && !window.studioConfig.demo)
    return (
      <div className="gate">
        <form className="box">
          <img width="136" src={window.art["/assets/wskrs/logo-colored.webp"]} alt="WSKRS" />
          <h1>Studio dashboard</h1>
          <p>Checking protection…</p>
        </form>
      </div>
    );
  return (
    <div className="gate">
      {factor ? (
        <form className="box" onSubmit={verify}>
          <h1>Two-step verification</h1>
          {factor.qr && (
            <>
              <p>
                Scan this private QR code with your authenticator app. Keep access to the app for
                future sign-ins.
              </p>
              <img
                width="200"
                style={{ background: "white", padding: 8 }}
                src={factor.qr}
                alt="Authenticator setup code"
              />
            </>
          )}
          <fieldset disabled={pending}>
            <label>
              Six-digit authenticator code
              <input
                name="code"
                inputMode="numeric"
                pattern="[0-9]{6}"
                required
                autoComplete="one-time-code"
              />
            </label>
            <button className="gold">Verify</button>
            <button type="button" onClick={cancel}>
              Back to sign in
            </button>
          </fieldset>
          {error && <p role="alert">{error}</p>}
        </form>
      ) : mode === "recovery" ? (
        <form className="box" onSubmit={setNewPassword}>
          <img width="136" src={window.art["/assets/wskrs/logo-colored.webp"]} alt="WSKRS" />
          <h1>Set a new password</h1>
          <p>You opened a signed reset link. Choose a password for your editor account.</p>
          <fieldset disabled={pending}>
            <label>
              New password
              <input
                type="password"
                name="password"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </label>
            <label>
              Repeat it
              <input
                type="password"
                name="confirm"
                required
                minLength={8}
                autoComplete="new-password"
              />
            </label>
            <button className="gold">{pending ? "Saving…" : "Save password"}</button>
          </fieldset>
          <p className="swap">
            <button type="button" onClick={() => setMode("form")}>
              Back to sign in
            </button>
          </p>
          {error && <p role="alert">{error}</p>}
          {note && <p className="matched">{note}</p>}
        </form>
      ) : mode === "reset" ? (
        <form className="box" onSubmit={sendReset}>
          <img width="136" src={window.art["/assets/wskrs/logo-colored.webp"]} alt="WSKRS" />
          <h1>Reset your password</h1>
          <p>Enter your editor email and the studio backend will email a reset link.</p>
          <fieldset disabled={pending}>
            <label>
              Email
              <input type="email" name="email" required autoComplete="username" />
            </label>
            <button className="gold">{pending ? "Sending…" : "Email me a reset link"}</button>
          </fieldset>
          <p className="swap">
            <button type="button" onClick={() => setMode("form")}>
              Back to sign in
            </button>
          </p>
          {error && <p role="alert">{error}</p>}
          {note && <p className="matched">{note}</p>}
        </form>
      ) : (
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
          <p className="swap">
            <button type="button" onClick={() => setMode("reset")}>
              Set or reset password
            </button>
          </p>
          {error && <p role="alert">{error}</p>}
          {note && <p className="matched">{note}</p>}
        </form>
      )}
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
