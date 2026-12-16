# Reels Hub

One page for every reel in `Desktop/Claude`: which ones are posted, where, how they're doing, and a Post button for the rest.

**Double-click `Reels Hub` on the Desktop.** It opens http://localhost:4545 in your browser, and you don't need to open Claude.

How the shortcut works: the server runs as a macOS background job, `~/Library/LaunchAgents/local.reelshub.server.plist`. It only starts when you click the shortcut, never at login, and stays running until you restart or log out. It runs as a background job because macOS refuses to let a home-made app read the Desktop folder, while background jobs (like the daily posting schedule) are allowed to. Its log is at `~/Library/Logs/ReelsHub.log`.

- Stop it: `launchctl kill TERM gui/$(id -u)/local.reelshub.server`
- Remove the shortcut completely: `launchctl bootout gui/$(id -u)/local.reelshub.server`, then delete the plist and `Reels Hub.app`.
- Run it by hand instead: `cd ~/Desktop/Claude/reels-hub && npm start`

It runs on this Mac only and needs no install (Node 20+, ffmpeg).

## What it shows

- **Folders** in the left sidebar. Any folder in `Desktop/Claude` with `projects/` + `out/` (Remotion studios) or `stories/` + `output/` (ai-story-reels) shows up automatically.
- **Each reel's status**: Posted, Ready to post, Not rendered, No caption, and whether it is in the studio's daily queue.
- **Where it's posted**: one chip per account. Open a reel to see the analytics for each account: views, reach, likes, comments, shares, saves, interactions and average watch time.
- **Totals** for the folder at the top.

**Filters and sorting**:
- *Status chips* (with counts): All, Posted, Ready to post, In queue, Posting now, Not ready.
- *Account filter*: "Posted on @x", or "Not yet on @x" to find reels you could cross-post.
- *Sort*: recently or oldest posted; most views, reach, likes, comments, shares or saves; longest average watch time; best engagement rate; most accounts; or title. With an account selected, the metric sorts use that account's numbers only.
- *Search* covers title, id and caption.

Your choices are remembered, and reels stay grouped by folder.

Analytics come from Meta's Insights API and refresh every 30 minutes, or when you click *Refresh analytics*. They are cached in `data/analytics.json`.

## Posting

Click **Post** and pick one of two options:

1. **Default account**: the folder's own account (from its `.env`), or whichever account you set in the *Default account* dropdown at the top of the folder.
2. **Choose from connected accounts**: tick one or more accounts.

Before posting, it checks the video and caption against Meta's Reel specs. It warns you if the reel is already on that account, or if that account has already posted today. Uploading and processing take a few minutes and run in the background.

- Posts to a studio's own account are also written into that studio's `.instagram/state.json`. Its daily schedule counts them and drops the reel from its queue.
- Posts to other accounts are recorded in `data/posts.json`.

## Connected accounts

An account is connected when a studio's `.env` has `INSTAGRAM_USERNAME`, `INSTAGRAM_ACCESS_TOKEN` and `INSTAGRAM_ACCOUNT_ID`. To connect one, follow the studio's `INSTAGRAM.md`. Tokens are read on the server and never sent to the page.

## Connecting accounts (Instagram, YouTube, TikTok)

Click **+ Connect account** at the top and pick a platform. Each platform needs a free developer app that you create once. The dialog lists the steps and the exact redirect address to paste (`http://localhost:4545/oauth/<platform>/callback`). After you paste the app's ID and secret, the button sends you to the platform's own login page, and the hub saves the account when you come back.

- App details are stored in `data/credentials.json`, and account tokens in `data/accounts.json`. Both are readable only by you and are never sent to the page.
- **Many accounts:** connect as many as you like on each platform. Google and TikTok ask which login to use every time. On Instagram, one Facebook login adds every account linked to that profile's Pages; to add accounts from a different Facebook profile, log out of facebook.com first.
- **Disconnect:** click **Accounts · + Add** (or any account at the top) and press *Disconnect* next to the account, or use the ✕ on its chip. Posts stay online.
  - Accounts connected from the browser: the saved login is deleted. Connect it again to bring it back.
  - Accounts from a studio's `.env`: they're hidden from the hub (listed in `data/settings.json` as `hiddenAccounts`) and the `.env` isn't touched, so that studio's own daily schedule keeps working. Press *Reconnect* to bring one back.
- **Instagram:** a single Facebook login adds every Instagram account linked to your Pages.
- **YouTube:** Google keeps API uploads **Private** until your Google Cloud project passes YouTube's API audit. Stats work right away.
- **TikTok:** posts are **"Only me"**, and the account must be private, until TikTok audits your app. Stats work right away.

## Notifications

Every post and every failure triggers a Mac notification banner and a browser notification (click 🔔 to turn them on and send a test). This covers posts made from the hub and posts made by a studio's own daily schedule. While the hub is running, it checks each studio's `.instagram/state.json` and `post.log` every minute.

## ⚡ Post next and ⚡ Make next

Both are at the top of a folder, and neither asks any questions.

- **Post next** posts the folder's next ready reel to its *Default account*. The studio's queue goes first, then the oldest rendered reel. A 5-second toast with **Undo** guards against a stray click, then it posts and you get a notification when it's live.
- **Make next** runs Claude Code unattended in that folder. It takes the first idea you saved with *+ New reel*, or Claude picks the best next one from the strategy. The script approval gate is skipped for that run, and Claude goes through voice, sync, render and the self-check. A progress line shows each step, with a **Stop** button. It never posts or queues anything. A reel takes about 10–20 minutes and uses your Claude plan.
  - The run can only edit files and use the studio's own commands (`npm run …`, `node`, `ffmpeg`). Logs are in `data/make-jobs/`.
  - Progress: the folder shows the current step in plain words, minutes so far, and "last activity X s ago", plus a row of stages (Research → Script → Voice → Captions → Scenes → Check → Render → Caption). The sidebar shows a spinner next to the folder, and the page refreshes every 5 s.
  - Claude does the creative part (script, voice, captions, scenes, pre-render check) and hands over with `READY <id>`. The hub then renders and runs the full self-check itself, in its own process with no time limit (`npm run render` + `npm run check`, log in `data/make-jobs/<folder>-<id>-render.log`), with a frames progress bar. If the check fails, **Continue** sends the failure back to the same Claude session to fix.
  - Runs are separate from the hub's server, so restarting or closing the hub doesn't stop them. A run that's cut off anyway (Mac restart, Stop) shows **⏸ Cut off** with **↻ Continue**, which resumes the same Claude session and does only what's left.
  - You get a notification when a reel is made, fails, or is cut off. The plan-limit readings Claude reports during a run also keep the Usage meter accurate.
  - One-time setup: Claude Code has to be signed in on this Mac, separately from the Claude app. The first click offers to open Terminal with `claude auth login`.

## 📋 Tasks panel

Click **📋 Tasks** at the top (it shows how many are running, plus an amber count for ones that need you) to open a panel on the right:
- **Running:** reels being made, pictures being drawn, renders with a frames progress bar, and posts. Each has a Stop button.
- **Needs you:** failed tasks with the reason and **Fix & continue**, and paused or cut-off ones with **Continue**.
- **Done:** recent renders (with Open) and posts (with View ↗).

It updates every 4 seconds and stays open across reloads if you leave it open. A folder can have several tasks at once, for example making Day 3 while Day 2 renders. Renders run one at a time so the Mac isn't overloaded.

## + New reel

The button opens a form: folder, idea, format, and a box for recommendations or strategy changes. The form also suggests notes from your numbers, such as your best reel and your most shared one. On submit it can append the notes to that folder's `STRATEGY.md`. It saves the request as a "Requested" card, copies a ready prompt and opens Claude. Start a Code session in that folder and paste it. Claude makes the reel, and you approve the script first.

## + New folder

A five-step popup:

1. **Niche:** pick one from the trending list or add your own, plus language, audience and tone.
2. **Name:** Gemini suggests 18 names, and each one is checked on instagram.com and youtube.com (via yt-dlp). Names free on both come first. "More names" gives new ones, and you can check your own. "Free" means no account uses the name right now, so grab it soon.
3. **Profile:** pick the theme, then get a profile picture in its colours (Gemini image, "New picture" for another), the Instagram name field and bio (150-character limit), a YouTube description and a first reel to pin. All of it is editable.
4. **Trending reels:** finds about 20 reels working right now in the niche.
   - *Instagram:* Gemini (with Google Search) names about 12 active creators. Their latest reels are read through Instagram's official business discovery API using your connected account, and ranked by how far each beat that creator's usual views.
   - *YouTube:* Shorts from niche hashtags, ranked by views.
   - A Gemini pass drops off-topic posts. Pick the best 5.
5. **Skill & create:** Gemini watches the 5 reels where it can and writes a `viral-playbook` skill covering hooks, a timed beat sheet, pacing, endings, captions, 10 ideas in that style, and what to avoid. Then set length, voice, posting and strategies, and create the folder.

The folder is copied from `reel-studio-kit` as an APFS clone, so `node_modules` uses no extra disk. It gets:
- `brand/profile.png`
- `PROFILE.md` (bio and descriptions to paste)
- `.claude/skills/viral-playbook/SKILL.md`
- `research/viral-picks.md`
- `src/brand.ts`, `STRATEGY.md` and `BRIEF.md`

Then it copies a setup prompt for Claude. Use ← Back to return to any step. The draft is saved after every change, both in the browser and in `data/wizard-draft.json`, so a reload, a closed tab or another browser picks it up again. The sidebar button then reads "↻ Resume <name>". *Start over* deletes it. It needs `GEMINI_API_KEY` in a studio `.env` (ai-story-reels has one) and a connected Instagram account for the Instagram half of step 4. Work-in-progress files are in `data/wizard/`.

## 👤 Profile per folder

Click the round picture next to a folder's name, or *Profile, bio & picture*, to see that page's profile picture (with Download), Instagram name field, bio, YouTube channel name, description and first reel to pin. Every field has a Copy button, and there's also Copy all.
- You can edit the fields and save them, or let ✨ AI write them or draw a new picture. The old picture is kept as `brand/profile-old-…png`.
- For connected accounts, it also shows what's live on Instagram now (name, bio, picture).
- It's saved in the folder as `brand/profile.png`, `brand/profile.json` and `PROFILE.md`. New folders get these automatically.

## 🎙 Voice per folder

Open a folder and click the **🎙** button at the top (it shows the folder's current voice). The popup:
- **Suggests a style** from the folder's niche. For example, Calm devotional for the Gita studio and Energetic facts for Gyaan Ka Dhamaka. You can switch styles, filter male or female, or search ElevenLabs' whole library.
- **Lists the best Hindi voices** for that style from ElevenLabs' public library, most used first.
- **▶ Sample** plays ElevenLabs' own clip for free.
- **▶ My script** reads a line from your latest reel in that voice. It costs about 1 credit per character the first time and is cached in `data/voice-samples/` after that.
- **Use** writes `ELEVENLABS_VOICE_ID` into that folder's `.env`. Every new voiceover there uses it, and reels already made keep their voice. For a folder on the free Edge voice (ai-story-reels), it also sets `VOICE_PROVIDER=elevenlabs`.

## 💰 Usage & costs

This is a separate view in the sidebar.

- **When to recharge:**
  - Your Claude plan's 5-hour and weekly usage, with reset times. The Claude app only saves these now and then, so the hub shows an "≈ live" estimate: tokens used since each window started, scaled by the last real reading. Real readings come from the app's file, from `data/plan-calibration.json`, or from typing the app's numbers under "Off? Type what the Claude app shows". The view refreshes every 2 minutes.
  - ElevenLabs credits left and the reset date. This needs the key's **User: Read** permission.
  - Instagram's 24-hour API posting quota.
- **Claude usage:** read from Claude Code's transcripts in `~/.claude/projects`, with today, 7-day, month and all-time totals, a 30-day chart, where the tokens go, and tables per reel, per folder, per session and per model. Dollar figures use Anthropic's pay-as-you-go prices (in `lib/usage.mjs`). On a Claude plan they're a yardstick for comparing work, not a bill.
- **Per reel:** cost is the work a session did while naming that reel in its commands. Batch commands split their cost across their reels. "Per reel made" per folder divides all of that folder's work by its rendered reels.
- **₹:** type your own ₹-per-$ rate at the top to see rupees.
- Each reel's detail panel shows its Claude cost, voice credits and the folder average.

## Adding a platform

Each platform is one file in `platforms/` that exports `platform`, `accountsFrom`, `postKey`, `authUrl`, `handleCallback`, `fetchAccount` and `publish`.

## Paste a token (Instagram)

Accounts → Instagram → "Or paste a new token". Paste any Facebook token (user token from Graph API Explorer, or a Page token).
The hub lists every Instagram account behind it (tokens never go to the page), you tick which to store, then "Store selected".
Already-connected accounts get the new token; accounts that live in a studio `.env` get `INSTAGRAM_ACCESS_TOKEN` updated there too.
With the Meta App ID and App Secret saved, a short user token is swapped for a long-lasting one first, so the Page tokens never expire.
Without them, a token from Graph API Explorer runs out in about an hour, and the popup warns you.

## Retry on reels with no video

Every reel without a video (in a Remotion studio folder) has a **↻ Retry** button on its card and in its drawer.
- It has a voiceover: the hub renders it again (pictures first for photo reels), then runs the self-check. If another render is running, it waits in `data/render-queue.json` and starts next.
- No voiceover yet: Claude resumes the stopped Make next run for that reel, or starts one that does only the missing steps for that reel id, then the hub renders.
While it works, the button turns into the current step. Follow it in Tasks.

## Folder chat

Open a folder and press **💬 Chat**: a side panel where you talk to Claude about that folder. Each folder keeps one ongoing
conversation (Claude Code, resumed every turn, running inside the folder with the same tools as Make next), saved in
`data/chats/<folder>.json` with each reply's log next to it. Replies run detached, so a hub restart doesn't cut them off.
Claude follows the folder's CLAUDE.md and skills (script approval in the chat), never posts or queues, and points to
↻ Retry for renders. **New chat** starts fresh (the old conversation is kept, renamed). Enter sends, Shift+Enter is a new line.

## Pause, resume and cancel

- **Uploads (posts):** ⏸ Pause / ▶ Resume / ✕ Cancel in the Tasks panel and in the reel drawer. A pause holds the upload stream itself and,
  on Instagram, also the last step before the reel goes live, so nothing goes live while paused. If the platform drops the connection
  during a long pause, the upload starts again after Resume. Cancel ends the upload, and nothing is posted. Once a post is going live
  (Instagram's publish call, a finished YouTube upload, TikTok processing), it can no longer be stopped: the buttons say "Going live…".
- **Reel making and renders:** ⏸ Pause stops the run and keeps where it was (▶ Resume carries on). ✕ Cancel stops it for good: it can't be
  resumed, leaves "Needs you" and the render queue. Files made so far stay in the folder.
