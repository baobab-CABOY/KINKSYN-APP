#!/usr/bin/env bash
# Rebuild css/tailwind.css from the classes used in index.html + js/**/*.js. Pinned version = reproducible output.
cd "$(dirname "$0")/.." || exit 1
npx -y tailwindcss@3.4.19 -c tools/tailwind.config.js -i css/tailwind.in.css -o css/tailwind.css --minify 2>&1 | grep -v "^$" | tail -1
