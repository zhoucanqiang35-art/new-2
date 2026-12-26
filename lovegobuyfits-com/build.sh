#!/bin/bash
set -euo pipefail
sha256sum -c assets/sha256.txt
cat assets/site.tar.gz.[0-9][0-9][0-9] | tar xzf -
export SITE_PREVIEW=0
node verify-locales.mjs
node node_modules/astro/bin/astro.mjs build
node share.mjs
node resolve.mjs
node verify.mjs
node server/build.mjs
