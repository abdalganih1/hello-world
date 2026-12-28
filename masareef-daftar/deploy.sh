#!/bin/sh
# النشر: خادم المزامنة أولاً، ثم الموقع. يحتاج CLOUDFLARE_API_TOKEN و CLOUDFLARE_ACCOUNT_ID.
set -e
cd "$(dirname "$0")"
rm -rf dist && cp -r public dist && cp sync/worker.js dist/_worker.js
./files.sh dist dist
(cd sync && npx -y wrangler@4 deploy)
npx -y wrangler@4 pages deploy --branch main --commit-dirty=true
