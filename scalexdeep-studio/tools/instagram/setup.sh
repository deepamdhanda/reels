#!/usr/bin/env bash
# Asks for the Meta app details, saves them to .env, and connects Instagram.
# Secrets stay hidden as they are pasted, and they are never printed.
set -u
cd "$(dirname "$0")/../.." || exit 1

echo "Connect @gyaankadhamaka. Paste each value and press Return."
echo "The app ID and secret are in your Meta app, under App settings > Basic."
read -rp "App ID: " APP_ID
read -rsp "App Secret (stays hidden): " APP_SECRET; echo
read -rsp "Temporary token from Graph API Explorer (stays hidden): " USER_TOKEN; echo

if [ -z "$APP_ID" ] || [ -z "$APP_SECRET" ] || [ -z "$USER_TOKEN" ]; then
  echo "One of the values was empty, so nothing was saved. Run this again."
  exit 1
fi

APP_ID="$APP_ID" APP_SECRET="$APP_SECRET" USER_TOKEN="$USER_TOKEN" perl -i -pe '
  s/^INSTAGRAM_APP_ID=.*/INSTAGRAM_APP_ID=$ENV{APP_ID}/;
  s/^INSTAGRAM_APP_SECRET=.*/INSTAGRAM_APP_SECRET=$ENV{APP_SECRET}/;
  s/^INSTAGRAM_USER_TOKEN=.*/INSTAGRAM_USER_TOKEN=$ENV{USER_TOKEN}/;
' .env
chmod 600 .env
unset APP_SECRET USER_TOKEN
echo "Saved. Connecting..."
npm run --silent instagram -- connect && npm run --silent instagram -- status
