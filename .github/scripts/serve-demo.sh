#!/usr/bin/env bash
#
# Serves the built demo (demo/dist) with Vite's own preview server on 127.0.0.1:<port> (8542 by default).
#
#   bash .github/scripts/serve-demo.sh [port]

set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HERE/../.." && pwd)"
DEMO_DIR="${DEMO_DIR:-$ROOT/demo}"
PORT="${1:-8542}"

cd "$DEMO_DIR"
exec npx vite preview --host 127.0.0.1 --port "$PORT" --strictPort < /dev/null
