#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p dist
cat payload/site.tgz.* | sha256sum -c checksums
cat payload/site.tgz.* | tar -xzf - -C dist
cp -R src/. dist/
node --check dist/finder.js
node --check dist/app.js
node generate.cjs
