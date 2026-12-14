#!/usr/bin/env bash
# Deploy the committed site to Cloudflare Pages (farfuture.studio), then tell
# search engines it changed.
#
# Needs a Cloudflare login: run `npx wrangler login` once, or set
# CLOUDFLARE_API_TOKEN. Override the project with PAGES_PROJECT=name.
set -euo pipefail

PROJECT="${PAGES_PROJECT:-farfuture}"
SITE="https://farfuture.studio"

root="$(git rev-parse --show-toplevel)"
out="$(mktemp -d)"
trap 'rm -rf "$out"' EXIT

# Only files that belong on the web: what's committed, minus repo housekeeping.
git -C "$root" archive HEAD | tar -x -C "$out"
rm -rf "$out/README.md" "$out/.gitignore" "$out/scripts"

npx wrangler pages deploy "$out" --project-name "$PROJECT" --branch main --commit-dirty=true

# IndexNow: notifies Bing, Yandex, Seznam and others right away.
key_file="$(cd "$root" && ls -1 | grep -E '^[0-9a-f]{32}\.txt$' | head -n 1 || true)"
if [[ -n "$key_file" ]]; then
  key="${key_file%.txt}"
  curl -fsS -o /dev/null -w "IndexNow: HTTP %{http_code}\n" \
    "https://api.indexnow.org/indexnow?url=${SITE}/&key=${key}" || echo "IndexNow ping failed (not critical)"
fi
