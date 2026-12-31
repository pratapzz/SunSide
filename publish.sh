#!/bin/sh
set -eu
cd "$(dirname "$0")"
assets=$(mktemp -d)
trap 'rm -rf "$assets"' EXIT
cp index.html app.js box.js icons.js languages.js suncalc.js three.js view.js style.css sun.svg licenses.txt robots.txt sitemap.xml "$assets/"
cp -R images "$assets/"
wrangler deploy --name sunside --compatibility-date 2025-10-01 --assets "$assets"
