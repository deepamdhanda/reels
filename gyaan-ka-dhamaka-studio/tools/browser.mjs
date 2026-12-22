// Shared: pick a browser for Remotion. Set BROWSER_EXECUTABLE to force one.
// If Remotion's own headless Chrome cannot start, macOS users can fall back to installed Google Chrome.
import fs from "node:fs";
import "./env.mjs"; // so BROWSER_EXECUTABLE in the folder's .env is used, not only the shell's

export const MAC_CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

export const browserFlag = () => {
  const forced = process.env.BROWSER_EXECUTABLE;
  if (forced) return forced;
  return null;
};

export const fallbackBrowser = () => (fs.existsSync(MAC_CHROME) ? MAC_CHROME : null);

// 3D reels (they import src/world3d) need WebGL: the graphics chip on a Mac, software drawing on GitHub's machines.
// Other reels return undefined and render exactly as before.
export const glFlag = (id) => {
  const f = new URL(`../src/reels/${id}/Reel.tsx`, import.meta.url);
  if (!fs.existsSync(f) || !fs.readFileSync(f, "utf8").includes("world3d")) return undefined;
  return process.platform === "darwin" ? "angle" : "swangle";
};
