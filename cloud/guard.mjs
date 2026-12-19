// Refuses a commit if any secret value appears in the staged changes, or a secret file is staged.
// Secrets come from the environment (STUDIO_ENV, ACCOUNTS_JSON, CLAUDE_CODE_OAUTH_TOKEN) or, on the Mac,
// from files passed as arguments (.env files and the hub's accounts/credentials JSON).
// Prints file names only, never the values.
import { execSync } from "node:child_process";
import fs from "node:fs";

const values = new Set();
const addEnvText = (text) => {
  for (const line of String(text || "").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && /KEY|TOKEN|SECRET|PASSWORD/i.test(m[1])) { const v = m[2].replace(/^["']|["']$/g, ""); if (v.length >= 12) values.add(v); }
  }
};
const addJson = (text) => {
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) {
      if (typeof v === "string" && /token|secret/i.test(k) && v.length >= 12) values.add(v);
      else walk(v);
    }
  };
  try { walk(JSON.parse(text)); } catch {}
};
for (const v of Object.keys(process.env).filter((k) => /^ENV_|^STUDIO_ENV$/.test(k)).map((k) => process.env[k])) addEnvText(v);
if (process.env.ACCOUNTS_JSON) addJson(process.env.ACCOUNTS_JSON);
if (process.env.CLAUDE_CODE_OAUTH_TOKEN) values.add(process.env.CLAUDE_CODE_OAUTH_TOKEN);
for (const k of ["META_APP_SECRET", "ACCOUNTS_KEY", "CODE"]) if ((process.env[k] || "").length >= 12) values.add(process.env[k]);
for (const f of process.argv.slice(2)) { const t = fs.readFileSync(f, "utf8"); f.endsWith(".json") ? addJson(t) : addEnvText(t); }

const staged = execSync("git diff --cached --name-only", { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n").filter(Boolean);
const badNames = staged.filter((f) => /(^|\/)\.env$|accounts\.json$|credentials\.json$|\.pem$|id_ed25519|oracle_reels/.test(f));
const leaks = new Set();
if (values.size) {
  for (const f of staged) {
    if (/\.(mp3|wav|m4a|mp4|mov|png|jpe?g|webp|gif|ttf|otf|woff2?)$/i.test(f)) continue;
    let text;
    try { text = execSync(`git show :${JSON.stringify(f).slice(1, -1)}`, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }); } catch { continue; }
    for (const v of values) if (text.includes(v)) { leaks.add(f); break; }
  }
}
if (badNames.length || leaks.size) {
  console.error(`::error::Commit blocked: secret file or value found in: ${[...new Set([...badNames, ...leaks])].join(", ")}`);
  process.exit(1);
}
console.log(`Secret check passed (${staged.length} files, ${values.size} secret values checked).`);
