#!/bin/bash
# Builds the site into lambda/, the folder that "aws cloudformation package" uploads.
# static/resources is left out: those files are served from S3 by CloudFront.
set -euo pipefail
cd "$(dirname "$0")/.."

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

rsync -a --exclude /static/resources \
  src static vite.config.js jsconfig.json package.json package-lock.json "$work/"
ln -s "$PWD/node_modules" "$work/node_modules"
(cd "$work" && node_modules/.bin/vite build)

rm -rf lambda
mkdir lambda
cp -R "$work/build" lambda/build
cp package.json package-lock.json lambda/
(cd lambda && npm ci --omit=dev --ignore-scripts --no-audit --no-fund)

cat > lambda/run.sh <<'RUN'
#!/bin/bash
exec node build/index.js
RUN
chmod +x lambda/run.sh
