#!/usr/bin/env bash
set -euo pipefail
export GIT_TERMINAL_PROMPT=0 PYTHONDONTWRITEBYTECODE=1
repo=https://github.com/jrgoedmakers/civictrace.git
gitpub(){ git -c credential.helper= -c 'credential.helper=!gh auth git-credential' "$@"; }
[[ $(git branch --show-current) == main && $(git remote get-url origin) == "$repo" && -z $(git status --porcelain) ]] || { echo "Expected clean CivicTrace main"; exit 1; }
gitpub fetch origin main
[[ $(git rev-parse HEAD) == $(git rev-parse FETCH_HEAD) ]] || { echo 'Local and published branches differ. Review before resuming.'; exit 1; }
# Build a disposable copy so a failed run leaves the checkout unchanged.
stage=$(mktemp -d)
trap 'rm -rf -- "$stage"' EXIT
git clone --quiet --local --no-hardlinks . "$stage"
(
 cd "$stage"
 python3 -B update.py
 python3 -B president.py || echo "FEC unavailable. Keeping previous candidate data and check date." >&2
 python3 -B test_president.py
 python3 -B test_update.py
 node build.mjs
 node test.mjs
 node browser-test.mjs
 git add presidents.json recent.json docs/index.html
 if ! git diff --cached --quiet; then
   git -c user.name='CivicTrace Daily' -c user.email='daily@civictrace.invalid' commit -m "Refresh House and presidential records $(date -u +%F)"
   gitpub push "$repo" HEAD:refs/heads/main
 else
   echo 'No changes to publish'
 fi
)
gitpub fetch origin main
if [[ -z $(git status --porcelain) && $(git branch --show-current) == main && $(git -C "$stage" rev-parse HEAD) == $(git rev-parse FETCH_HEAD) ]]; then
 git merge --ff-only FETCH_HEAD
fi
