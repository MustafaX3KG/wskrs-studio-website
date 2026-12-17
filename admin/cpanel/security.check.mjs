import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

test("preview headers, unauthenticated limits and route isolation", (t) => {
  const home = mkdtempSync(join(tmpdir(), "studio-check-"));
  t.after(() => rmSync(home, { recursive: true, force: true }));
  const site = join(home, "public_html", "preview.wskrs.studio");
  mkdirSync(site, { recursive: true });
  mkdirSync(join(home, "wskrs-releases"));
  copyFileSync(new URL("./studio.php", import.meta.url), join(site, "studio.php"));
  writeFileSync(join(site, "index.html"), "<script>window.isRelease=true;</script>");
  function request(path, method = "GET") {
    const code = [
      '$_SERVER["HTTP_HOST"]="preview.wskrs.studio";',
      '$_SERVER["REQUEST_URI"]=$argv[1];',
      '$_SERVER["REQUEST_METHOD"]=$argv[2];',
      'register_shutdown_function(function(){echo "|".http_response_code();});',
      'require "studio.php";',
    ].join("");
    return execFileSync("php", ["-r", code, path, method], { cwd: site, encoding: "utf8" });
  }
  const first = request("/");
  assert.match(first, /<script nonce="[^"]+">/);
  assert.notEqual(first, request("/"));
  assert.equal(request("/studio.php"), "{}|404");
  assert.equal(request("/api/publish"), "{}|405");
  for (let i = 0; i < 12; i++) assert.equal(request("/api/publish", "POST"), "{}|403");
  assert.equal(request("/api/publish", "POST"), "{}|429");
  assert.equal(request("/api/status"), "{}|403");
});
