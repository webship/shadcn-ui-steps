#!/usr/bin/env bash
#
# Makes the demo the suite runs on: demo-src/ (a Vite React app whose components were added with the component set's
# CLI on its Radix base, and one page of ours that shows them) is copied into demo/ beside .github/, installed from its
# lock and built. It runs with the Node.js of the machine (24 or newer); NODE_IMAGE runs it in a Node.js container
# instead (for example node:24-bookworm-slim), so that nothing runs on the machine.
#
#   DEMO_DIR    where the app goes (default: demo/, beside .github/)
#   NODE_IMAGE  a Node.js image to build in (default: none, the machine's Node.js)

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
DEMO_DIR="${DEMO_DIR:-$ROOT/demo}"
NODE_IMAGE="${NODE_IMAGE:-}"

if [ -e "$DEMO_DIR" ] && [ -n "$(ls -A "$DEMO_DIR" 2> /dev/null)" ]; then
  echo "$DEMO_DIR is there already and not empty: remove it to build the demo again." >&2
  exit 1
fi
mkdir -p "$DEMO_DIR"
cp -r "$ROOT/demo-src/." "$DEMO_DIR/"

build='npm ci --no-audit --no-fund && npx vite build && node -e "for (const p of [\"radix-ui\", \"react\", \"shadcn\", \"sonner\", \"cmdk\", \"tailwindcss\", \"vite\"]) console.log(p, require(\"./node_modules/\" + p + \"/package.json\").version)"'
if [ -n "$NODE_IMAGE" ]; then
  docker run --rm -u "$(id -u):$(id -g)" -e HOME=/tmp -e npm_config_cache=/tmp/.npm -e npm_config_update_notifier=false \
    -v "$DEMO_DIR:/app" -w /app "$NODE_IMAGE" bash -c "$build" < /dev/null
else
  (cd "$DEMO_DIR" && bash -c "$build" < /dev/null)
fi

echo "Built the demo into $DEMO_DIR/dist"
