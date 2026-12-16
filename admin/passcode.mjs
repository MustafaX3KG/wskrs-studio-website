// Local dashboard passcode, independent of the Lovable/Supabase account.
// The hash lives in an ignored file (admin/local-auth.json); never the code.
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

export function hashPasscode(passcode, salt = randomBytes(16).toString("hex")) {
  return { salt, hash: scryptSync(passcode, salt, 32).toString("hex") };
}

export function verifyPasscode(passcode, stored) {
  const actual = scryptSync(passcode, stored.salt, 32);
  const expected = Buffer.from(stored.hash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function readGate(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (e) {
    if (e.code === "ENOENT") return null;
    throw e;
  }
}

export async function setPasscode(file, passcode) {
  const tmp = file + ".tmp";
  await writeFile(tmp, JSON.stringify(hashPasscode(passcode)));
  await rename(tmp, file);
}

export async function clearPasscode(file) {
  await writeFile(file, "null");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const file = fileURLToPath(new URL("./local-auth.json", import.meta.url));
  const arg = process.argv[2];
  if (!arg || ["--help", "-h"].includes(arg)) {
    console.log(
      "Usage: node admin/passcode.mjs <new-passcode>   set/update the dashboard passcode\n" +
        "       node admin/passcode.mjs --clear          remove it (publisher stops asking)\n" +
        "The publisher serves the dashboard only after this passcode is entered.",
    );
    process.exit(arg ? 0 : 1);
  }
  if (arg === "--clear") {
    await clearPasscode(file);
    console.log("Passcode cleared. The publisher no longer requires one.");
  } else {
    if (arg.length < 6) throw Error("Use at least 6 characters.");
    await setPasscode(file, arg);
    console.log("Dashboard passcode saved to " + file + " (ignored by git).");
    console.log("Restart the publisher to apply it.");
  }
}
