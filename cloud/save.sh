#!/usr/bin/env bash
# Commits the given paths back to the repo (after the secret check) and pushes, retrying if another run pushed first.
# Usage: bash cloud/save.sh "message" path...
set -u
msg="$1"; shift
git config user.name "reels-bot"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -A -- "$@" 2>/dev/null || true
if git diff --cached --quiet; then echo "Nothing to save."; exit 0; fi
node cloud/guard.mjs || { git reset -q; exit 1; }
git commit -q -m "$msg"
for i in 1 2 3 4 5; do
  if git push -q; then echo "Saved."; exit 0; fi
  echo "Someone else pushed first; rebasing (try $i)…"
  git pull -q --rebase || { git rebase --abort 2>/dev/null; sleep $((i * 3)); git pull -q --rebase -X theirs || true; }
  sleep $((i * 2))
done
echo "::error::Could not push the changes."; exit 1
