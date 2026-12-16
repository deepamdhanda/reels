#!/usr/bin/env bash
# Stores a Claude token in the repo's GitHub Secrets without it showing up anywhere.
# Step 1 makes a new token (browser sign-in). Step 2 asks you to paste it (hidden) and saves it.
set -e
CLAUDE="/Users/apple/Library/Application Support/Claude/claude-code/2.1.335/b86f1352acdc/claude.app/Contents/MacOS/claude"
echo "Step 1 of 2: sign in to make a new Claude token. When it prints the token, copy it (it starts with sk-ant-oat)."
"$CLAUDE" setup-token
echo
echo "Step 2 of 2: paste the token below and press Enter (nothing shows while you paste)."
read -r -s TOKEN
echo
case "$TOKEN" in sk-ant-*) ;; *) echo "That doesn't look like a Claude token (it should start with sk-ant-). Run this again."; exit 1 ;; esac
printf '%s' "$TOKEN" | gh secret set CLAUDE_CODE_OAUTH_TOKEN -R deepamdhanda/reels
unset TOKEN
clear
echo "✓ Claude token saved to GitHub. You can close this tab."
