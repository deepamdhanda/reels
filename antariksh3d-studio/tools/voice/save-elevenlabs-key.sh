#!/usr/bin/env bash
# Saves a new ElevenLabs key to .env. The key stays hidden as it is pasted, and it is never printed.
set -u
cd "$(dirname "$0")/../.." || exit 1

read -rsp "Paste your new ElevenLabs key, then press Return (it stays hidden): " KEY; echo
if [ -z "$KEY" ]; then
  echo "Nothing was pasted, so nothing was saved. Run this again."
  exit 1
fi

case "$KEY" in
  sk_*) ;;
  *) echo "That is not the secret key, so nothing was saved. The secret key starts with sk_ and ElevenLabs shows it only once, when the key is created."; exit 1 ;;
esac

KEY="$KEY" perl -i -pe 's/^ELEVENLABS_API_KEY=.*/ELEVENLABS_API_KEY=$ENV{KEY}/' .env
chmod 600 .env
unset KEY
if grep -q '^ELEVENLABS_API_KEY=.' .env; then
  echo "Saved. Go back to the chat and say done."
else
  echo "Not saved: .env has no ELEVENLABS_API_KEY line."
  exit 1
fi
