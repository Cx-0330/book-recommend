#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

PORT="${1:-8765}"
if command -v python3 >/dev/null 2>&1; then
  PY=python3
elif command -v python >/dev/null 2>&1; then
  PY=python
else
  echo "Python 3 was not found. Install it from https://www.python.org/downloads/"
  exit 1
fi

echo "=========================================="
echo "  Smart Library Recommendation System"
echo "=========================================="
echo "  Local: http://127.0.0.1:${PORT}/index.html"
echo "  LAN:   http://YOUR-IP:${PORT}/index.html"
echo "  Press Ctrl+C to stop the server."
echo "=========================================="

if command -v open >/dev/null 2>&1; then
  (sleep 1; open "http://127.0.0.1:${PORT}/index.html") &
elif command -v xdg-open >/dev/null 2>&1; then
  (sleep 1; xdg-open "http://127.0.0.1:${PORT}/index.html") &
fi

exec "$PY" -m http.server "$PORT" --bind 0.0.0.0
