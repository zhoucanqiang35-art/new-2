#!/bin/sh
set -eu
cat data/public.part-* | sha256sum | grep -F "$(cat data/archive.sha256)" >/dev/null
cat data/public.part-* | tar xzf -
