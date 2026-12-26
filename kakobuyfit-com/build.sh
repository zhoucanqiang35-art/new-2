#!/bin/bash
set -euo pipefail
sha256sum -c assets/sha256.txt
cat assets/site.tar.gz.[0-9][0-9][0-9] | tar xzf -
node server/check-languages.mjs
node server/check-images.mjs
node node_modules/astro/bin/astro.mjs build
node server/build.mjs
