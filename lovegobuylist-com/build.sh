#!/usr/bin/env bash
set -euo pipefail
sha256sum -c assets/SHA256SUMS
cat assets/site.part* | tar -xzf -
node verify.mjs
node verify-return.mjs
astro build
node generate-map.mjs
node verify-packed.mjs
test -s dist/index.html
grep -q 'class="minimal"' dist/index.html
! grep -q 'noindex' dist/index.html
