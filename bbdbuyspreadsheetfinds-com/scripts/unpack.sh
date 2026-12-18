set -eu
for file in catalog.json albums.json locale.js; do
  cat data/"$file".* > "public/$file"
done
