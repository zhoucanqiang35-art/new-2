#!/bin/sh
set -eu

cd "$(dirname "$0")/.."
cat assets/pikobuy-assets.tar.gz.part-* | tar -xzf -
