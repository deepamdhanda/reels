# Reels on GitHub Actions

Three reel pages are made and posted here every day, with no computer needed:

| Workflow | When | What it does |
|---|---|---|
| **Make reels** (`.github/workflows/make.yml`) | 01:00 India time, every day | Claude writes one reel per page (script, voice, captions, scenes), then the runner renders it, runs the studio's self-check, stores the video on the `videos` release and adds it to the page's queue. |
| **Post reels** (`post.yml`) | every 30 min | Posts each page's next reel to its Instagram and YouTube accounts once that day's chosen time has come. One post per page per day. Failed accounts are retried (3 tries). |
| **Stats** (`stats.yml`) | every 3 hours | Reads views for the last week's posts and updates each page's best-time test. |

**Dashboard:** the GitHub Pages site from `docs/`. It shows what is being made, what is ready, what was posted (with views) and the best-time test. Buttons (Make now, Retry, Make with my idea, Post now) need a fine-grained token with *Actions: read and write* on this repo, saved in the page's Settings. The token stays in that browser.

## Best posting time
Each page tries the times in `cloud/config.json` → `timing.slots` in turn. When every time has `samplesPerSlot` posts with a 24-hour Instagram view count, the page posts at the time with the highest median and re-tests another time every `exploreEvery`th day.

## Database
Plain JSON files in `db/<page>/`, committed back by the runs:
`queue/<reel>.json` (ready to post), `posts.json` (posts, views, posting-time test), `make.json` (make-run history).

## Secrets (Settings → Secrets and variables → Actions)
`CLAUDE_CODE_OAUTH_TOKEN`, `ACCOUNTS_JSON` (Instagram and YouTube accounts), `ENV_GEETA`, `ENV_GYAAN`, `ENV_TOONGAPPE` (each studio's `.env`).
Every commit from a run goes through `cloud/guard.mjs`, which blocks it if any secret value or secret file would be committed.
