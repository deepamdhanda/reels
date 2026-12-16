// Small JSON files under data/. Files holding secrets are written with owner-only permissions (600).
import fs from "node:fs";
import path from "node:path";

export const DATA = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "data");
fs.mkdirSync(path.join(DATA, "thumbs"), { recursive: true });

const SECRET = new Set(["credentials.json", "accounts.json"]);

export const load = (name, fallback) => {
  try { return JSON.parse(fs.readFileSync(path.join(DATA, name), "utf8")); } catch { return fallback; }
};
export const save = (name, value) => {
  const file = path.join(DATA, name);
  fs.writeFileSync(file, JSON.stringify(value, null, 2), SECRET.has(name) ? { mode: 0o600 } : undefined);
  if (SECRET.has(name)) fs.chmodSync(file, 0o600);
};

/** App credentials per platform, entered once in the Connect dialog: { instagram: { clientId, clientSecret }, ... } */
export const credentials = () => load("credentials.json", {});
export const setCredentials = (platform, value) => save("credentials.json", { ...credentials(), [platform]: value });

/** Accounts connected from the browser (tokens included). Studio .env accounts are read separately. */
export const storedAccounts = () => load("accounts.json", []);
export const upsertAccounts = (list) => {
  const all = storedAccounts().filter((a) => !list.some((n) => n.key === a.key));
  save("accounts.json", [...all, ...list]);
};
export const updateAccount = (key, patch) => save("accounts.json", storedAccounts().map((a) => (a.key === key ? { ...a, ...patch } : a)));
export const removeAccount = (key) => save("accounts.json", storedAccounts().filter((a) => a.key !== key));
