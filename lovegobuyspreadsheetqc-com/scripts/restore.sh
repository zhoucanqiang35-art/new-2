#!/bin/sh
set -eu
if [ ! -f public/data/catalog.json ]; then
  sha256sum -c resources/checksums.txt
  cat resources/data-?? | tar -xzf -
fi
