# WSKRS studio dashboard

The studio dashboard and publishing service are separate from the existing GitHub Pages deployment.

## Build

Run `npm ci` and `npm ci --prefix admin` from the repository root. Use Node 22 or newer.

- For cloud editing, set WSKRS_SUPABASE_URL and WSKRS_PUBLISHABLE_KEY to the original Cairo project's public browser configuration, or supply the same values as url and key in the ignored admin/browser.local JSON file. Run `node admin/build.mjs` and open `admin/dist/index.html`. The build embeds these public values. Never supply privileged keys. With no configuration the sign-in form stays disabled.
- For an offline sandbox, run `node admin/build.mjs --demo`. Open `admin/dist/demo.html`. Drafts stay in this browser and never sync with the studio. Use Settings to reset them.
- Run `node --test admin/cloud.check.mjs admin/releases.check.mjs` for isolated client checks.

## Access and drafts

Use the original WSKRS Cairo project's Lovable Cloud user management. After verifying the user's identity, an authorized owner must grant the account a studio editor entry through Lovable. Signing up alone grants no access. Sign in with the app account email and password. Settings includes sign-out. Refreshing the page requires signing in again.

The dashboard loads one shared website draft, starting with a bundled snapshot if the database is empty. Saving or reordering immediately updates the shared draft. A conflicting revision is rejected. Copy outstanding edits before reloading. The offline prototype's local changes are never imported automatically.

Uploads use the private studio-media bucket. JPEG, PNG, WebP and GIF are supported up to 10 MiB per file. A failed draft save after an upload can leave an unreferenced private file. Replacing an image preserves the previous file. The media library shows linked assets only.

## Website integration

Preview renders the actual site components in a sandboxed iframe with an in-memory router. Use the mobile toggle to change viewport width. The public build uses the original site content. Only studio-preview mode reads the private snapshot. Private uploads are downloaded through the editor session and embedded in memory. The preview receives no credentials. Contact delivery is disabled.

The first login imports the bundled content if no website row exists. Existing revisions are never replaced on login. The selected work position orders homepage cards separately from the complete projects list. The first award associated with each film appears in its header. Existing project galleries, collaboration media and service loops are bundled with the site. Full gallery management is outside this phase.

## Versions and publishing

After building the cloud dashboard, run `node admin/publisher.mjs` from the repository root. Open http://127.0.0.1:4179/admin/ and sign in as an editor. The server listens on loopback only. Use Versions to preview, export, restore or publish. The file-based dashboard supports history and static export. Publish requires the service.

Each successful draft save keeps the previous snapshot in the private draft's _versions field, capped at 20. Restoring saves a new revision. Offline history is browser-local and shares its storage quota with media. Avoid older dashboard builds that do not preserve history.

Publishing exposes the current website fields and linked images to visitors at the service root. The first release creates the site. Until then the root returns 404. The server reads the draft under the editor session, checks revisions before and after rendering, and switches current.json via rename. Previously published HTML remains on disk. Reinstate switches to an archived release without modifying the studio draft. Exports are self-contained index.html files with in-memory navigation when opened from disk.

For production use one server process behind HTTPS, proxy the entire origin, and back up WSKRS_RELEASE_DIR (default admin/releases.local) on persistent storage. Do not serve the archive or admin/dist as a static directory. Archives include all previously released images. Monitor disk use as each publication stores a complete site. The PORT environment variable overrides 4179. Restart the process after rebuilding. This server does not push to GitHub Pages or Lovable.

## Cloudflare local rehearsal

Use Node 24.22 or newer in the Node 24 line. From the repository root, install the root and admin dependencies above, then run the following with the same public browser settings.

```sh
npm ci --prefix admin/cloudflare
node admin/build.mjs
node --test admin/cloud.check.mjs admin/releases.check.mjs admin/cloudflare/edge.check.mjs
node admin/cloudflare/local.mjs
```

The local Worker listens on http://127.0.0.1:4180/ and serves the dashboard at /admin/. It starts with the original portfolio until a local release exists. Cloud sign-in and draft writes still use the real Lovable project. The demo.html file is isolated for practice. Local releases and their media persist in admin/releases.local/edge, separately from the Node publisher on port 4179. The Worker stores release content, so reinstating it applies the current site renderer. Production deployment is not part of this rehearsal.

The Worker entry is admin/cloudflare/worker.mjs. The LEDGER binding targets the SQLite Durable Object StudioLedger. ASSETS must expose only admin/dist/edge. STUDIO_URL and STUDIO_KEY use the same Lovable browser URL and publishable key as the admin build. Never expose the parent dist directory, draft history or server credentials. Verify account entitlements and runtime limits before deploying. Each publication snapshots referenced uploads again. Historical releases remain stored, so monitor usage and define retention before a production launch.

## cPanel staging deployment

The dashboard at https://preview.wskrs.studio/admin/ uses the existing Lovable editor login. Versions publishes only to the preview host. Saving a draft updates the shared cloud draft. The original static index.html remains the fallback for revision 11.

Run `node admin/build.mjs` and then `node admin/cpanel/build.mjs` from the repository root. Upload the studio-static folder under admin/dist/edge to the preview document root. Deploy the contents of admin/dist/cpanel relative to the cPanel account home, including the hidden .htaccess. The preview document root must contain the matching assets/wskrs tree and original revision 11 index.html. This layout assumes PHP 8 with cURL and fileinfo, Apache rewrite support and a PHP process running as the account owner.

Keep wskrs-releases outside public_html. Back up this folder along with the static site. Preserve current.json, the release directories and the initial site across updates. Replace only config.json and the application files. The config uses the public browser key. Never put cPanel credentials or service keys there. Invalidate cached studio-static assets after replacing them.

### Security requirements for the preview

The managed Lovable database must require both editor membership and an aal2 session in public.is_studio_editor(). This check protects drafts, media and publication. The deployment uses authenticator codes, so enable TOTP enrollment and verification on the identity provider. Verify provider throttling on sign-in and recovery separately. Those endpoints receive requests directly from the browser.

On first sign-in, enroll privately with an authenticator app. Keep a protected backup of the authenticator account. Losing the only verified factor requires identity verification and administrator assistance. Password reset alone does not restore editor access.

The PHP publisher limits each remote address to 12 publication requests and 60 status requests per minute. It also allows six authenticated publish attempts per minute across the studio. Configure the server to restore client addresses from trusted proxies only. Keep the private releases directory writable by the account owner. Deploy the dashboard script before updating studio.php. The script URL uses its modification time for cache invalidation.

Run `node --test admin/cpanel/security.check.mjs` with PHP 8 installed to check nonce rotation, access controls and rate limiting in a temporary directory.
