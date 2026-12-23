// The pages a "Make reels" run is for, as the job list GitHub Actions needs: node cloud/pages.mjs <folder|all>
// "all" (the nightly run) = every page that makes daily and has an account to post to, so an unconnected page
// doesn't fill its queue. A page made by hand is always allowed.
import { config, pageAccounts, secretOf } from "./lib.mjs";
const want = process.argv[2] || "all";
if (want !== "all" && !Object.hasOwn(config.pages, want)) { console.error(`::error::Unknown page ${want}`); process.exit(1); }
console.log(JSON.stringify(Object.entries(config.pages).filter(([k, p]) => (want === "all" ? p.makeEveryDay && pageAccounts(k).length : k === want)).map(([page]) => ({ page, secret: secretOf(page) }))));
