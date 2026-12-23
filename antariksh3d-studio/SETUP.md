# Antariksh 3D: going live

## Your part
1. Create Instagram **@antariksh3d** with `PROFILE.md` and `brand/profile.png`, then switch to Professional → Creator.
2. Create a Facebook Page "Antariksh 3D" and link the Instagram to it.
3. Optional: YouTube channel.

## Turning on the automation
The dashboard chat cannot push workflow files, so these need Claude Code on the Mac ("apply antariksh3d-studio/SETUP.md") or editing on github.com.

1. `cloud/config.json`, under `pages`:
   `"antariksh3d-studio": { "name": "Antariksh 3D", "makeEveryDay": true, "instagram": "antariksh3d" }`
2. `.github/workflows/make.yml`: add `antariksh3d-studio` to the `page` options, and `{"page":"antariksh3d-studio","secret":"ENV_GYAAN"}` to the `all=` list (reuses Gyaan's voice keys).
3. `.github/workflows/post.yml` and `chat.yml`: add `antariksh3d-studio` to their options.
4. `.github/workflows/dashboard.yml`: add `antariksh3d-studio/out` to the `mkdir -p` line.
5. `cloud/limits.mjs`: add `["antariksh3d-studio", "ENV_GYAAN"]` to both page lists.

6. `gyaan-ka-dhamaka-studio/STRATEGY.md`: add "Space topics now belong to @antariksh3d; do not make them here."

## Then
- Dashboard → Accounts → ➕ Add more via login. Allow the new Page and Instagram, keep all old ones ticked.
- Check "Posts to" for Antariksh 3D shows only its own accounts.
- Press ⚡ Make next and watch the first reel before its posting time.
