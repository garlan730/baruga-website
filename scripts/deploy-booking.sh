#!/bin/sh
# Publishes booking.barugamedicalcenter.com. The target repo only holds build output, so each
# deploy replaces its single commit. Run it after any change to the booking form.
set -e
cd "$(dirname "$0")/.."
npm run build:booking
cd dist-booking
git init -q -b main
git add -A
git commit -q -m "Build from baruga-website $(git -C .. rev-parse --short HEAD)"
git push -f git@github.com:garlan730/baruga-booking.git main
