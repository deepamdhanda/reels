// The clock: GitHub's own schedule (cron) can start hours late or not at all on a new repo, so this run keeps
// time itself. Every minute it checks India time and starts:
//   Post reels   every :00 and :30
//   Stats        every 3 hours at :15
//   Make reels   once a night at 01:00 (all pages)
//   Page ideas   Sundays at 10:00
// After ~5 h 40 min it starts a fresh Clock run and exits (a GitHub job may last at most 6 h).
import { spawnSync } from "node:child_process";

const repo = process.env.GITHUB_REPOSITORY;
const LIFE_MS = (5 * 60 + 40) * 60000;
const started = Date.now();
const fired = new Set();
import fs from "node:fs";
const config = JSON.parse(fs.readFileSync(new URL("./config.json", import.meta.url), "utf8"));
const FILM_PAGES = Object.entries(config.pages).filter(([, p]) => p.filmScripts).map(([k]) => k);

const gh = (args) => spawnSync("gh", args, { encoding: "utf8" });
const ist = () => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, h: +p.hour, m: +p.minute };
};
const start = (workflow, inputs = {}, why) => {
  const args = ["workflow", "run", workflow, "-R", repo, ...Object.entries(inputs).flatMap(([k, v]) => ["-f", `${k}=${v}`])];
  const r = gh(args);
  console.log(`${new Date().toISOString()} ${why}: ${r.status === 0 ? "started" : `could not start (${(r.stderr || "").trim()})`}`);
};
// Was a nightly make already started today (by an earlier Clock run)?
const nightlyDone = (date) => {
  const r = gh(["run", "list", "-R", repo, "--workflow", "make.yml", "--limit", "20", "--json", "displayTitle,createdAt"]);
  try { return JSON.parse(r.stdout).some((x) => x.displayTitle.includes("nightly") && Date.now() - Date.parse(x.createdAt) < 20 * 3600e3); } catch { return false; }
};

console.log("Clock started.");
while (Date.now() - started < LIFE_MS) {
  const t = ist();
  const key = (k) => `${t.date} ${k}`;
  if ((t.m === 0 || t.m === 30) && !fired.has(key(`post ${t.h}:${t.m}`))) { fired.add(key(`post ${t.h}:${t.m}`)); start("post.yml", {}, `Post check ${t.h}:${String(t.m).padStart(2, "0")}`); }
  if (t.m === 15 && t.h % 3 === 0 && !fired.has(key(`stats ${t.h}`))) { fired.add(key(`stats ${t.h}`)); start("stats.yml", {}, "Stats"); }
  // Saturday 21:00: Claude writes next week's face-reel scripts for pages that film (see config "filmScripts").
  const weekday = new Date(`${t.date}T12:00:00Z`).getUTCDay();
  if (weekday === 6 && t.h === 21 && t.m < 20 && !fired.has(key("film"))) {
    fired.add(key("film"));
    for (const page of FILM_PAGES) start("chat.yml", { scope: page, turn: `film${t.date.replace(/-/g, "")}`, message: "Write next week's face-reel shooting scripts now: follow .claude/skills/film-scripts/SKILL.md (3–4 scripts for the Sunday shoot, file names dated tomorrow). Use the latest numbers in STRATEGY.md and avoid topics used in projects/DIARY.md in the last 14 days." }, `Film scripts for ${page}`);
  }
  if (weekday === 0 && t.h === 10 && t.m < 20 && !fired.has(key("ideas"))) { fired.add(key("ideas")); start("ideas.yml", { scheduled: "true" }, "Page ideas"); }
  if (t.h === 1 && t.m < 20 && !fired.has(key("make"))) {
    fired.add(key("make"));
    if (!nightlyDone(t.date)) start("make.yml", { page: "all", nightly: "true" }, "Nightly make");
  }
  await new Promise((r) => setTimeout(r, 20000));
}
start("clock.yml", {}, "Next clock");
