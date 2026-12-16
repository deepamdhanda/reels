# Automatic Instagram posting from this laptop

Reels upload straight from this Mac through Meta's official API, with Facebook Login. There is no public video link and no third-party service. Checked against Meta's docs on 2026-11-06. It has not yet been tested on a live account, and Meta's screens change often.

## How it works

1. You approve a reel once: `npm run instagram -- queue add <id> --confirm VasudevKiGita`.
2. Every day at your chosen time, the Mac posts the next approved reel.

Safety rules built into the tool:

- At most one reel posts per calendar day, including any reel posted by hand.
- If the video or caption changes after approval, it will not post until you approve it again.
- It stops if the token belongs to any account other than @VasudevKiGita.
- An empty queue means nothing posts, and you get a notification.
- A failed reel stays in the queue. The schedule tries it again the next day, and you get a notification.

## One-time setup (about 20 minutes, you do this yourself)

1. **Make the account professional.** Switch @VasudevKiGita to a Creator or Business account in Instagram.
2. **Link a Facebook Page.** Create a Page for VasudevKiGita if you don't have one, and link it to the Instagram account in the Page's settings.
3. **Create the app.** Go to https://developers.facebook.com/apps, choose Create App, then the **Other** use case, then the **Business** type. Add the **Instagram** product and choose **API setup with Facebook login**.
4. **Get the temporary token.** Open https://developers.facebook.com/tools/explorer, select your app, and add these permissions: `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `instagram_manage_insights` (for the audit). Click Generate Access Token, and approve your Page and Instagram account.
5. **Save the details.** Run `npm run instagram:setup` and paste them when asked (they stay hidden). This also does step 6. Or add them to `.env` yourself. Never paste them in chat.
   ```
   INSTAGRAM_APP_ID=          from App settings > Basic
   INSTAGRAM_APP_SECRET=      from App settings > Basic
   INSTAGRAM_USER_TOKEN=      the temporary token from step 4
   ```
6. **Connect.** Run `npm run instagram -- connect`. It finds the Page linked to @VasudevKiGita, saves a long-lasting token, and deletes the app secret and temporary token from `.env`.
7. **Test.** Run `npm run instagram -- status`. It should show @VasudevKiGita.

Meta's docs say an app used only for a business you own needs Standard Access and no App Review. If a call is refused for permissions, check this first, along with Page Publishing Authorization if your Page requires it.

## Daily use

```bash
npm run instagram -- check <id>
npm run instagram -- queue add <id>
npm run instagram -- queue add <id> --confirm VasudevKiGita
npm run instagram -- queue list
npm run instagram -- queue remove <id>
npm run instagram -- post-next --dry-run
npm run instagram -- test-upload <id>
```

`test-upload` sends the video to Meta and waits for processing, but it never publishes. Use it to test the connection without anything appearing on the page.

`queue add` without `--confirm` is only a preview. To post one reel straight away, use `publish <id> --confirm VasudevKiGita`.

## Turn the schedule on or off

```bash
npm run instagram -- schedule install --time 19:00
npm run instagram -- schedule status
npm run instagram -- schedule remove
```

## What to know

- **The Mac must be on.** If it is asleep at posting time, macOS runs the job when it wakes. If it is shut down, that day's post can be missed.
- **Internet:** without it the post fails and is retried the next day.
- **Desktop folder permission:** this project is on the Desktop, and macOS may stop background jobs from reading it. If the log shows "Operation not permitted", allow `node` in System Settings > Privacy & Security, or move the folder out of Desktop and run `schedule install` again.
- **Logs:** `.instagram/post.log` and `.instagram/schedule.log`.
- **Token:** Meta says long-lived Page tokens have no expiry date, but changing your Facebook password or removing the app's access can end them. If that happens, repeat steps 4-6.
- **Limit:** Meta's docs give 100 API posts per 24 hours in one place and 50 in another. One reel a day is under both.
- **To cut off access:** run `schedule remove`, and delete the app or remove its access in your Facebook settings.
