#!/usr/bin/env bash
set -euo pipefail
sha256sum --quiet -c assets/SHA256SUMS
cat assets/site.part[0-9][0-9][0-9] | tar -xzf - --no-same-owner
export SITE_PREVIEW=0
node prepare.mjs
node node_modules/astro/bin/astro.mjs build
node preview-size.mjs
node resolve.mjs
node verify.mjs
node server/build.mjs
node audit-stores.mjs
node prune-index.mjs
node finish.mjs
