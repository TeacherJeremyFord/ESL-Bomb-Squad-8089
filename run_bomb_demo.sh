#!/usr/bin/env bash
# The Working Version on the Tailscale IP only (not reachable off-tailnet): the game pages (web/) and the Bomb Squad
# server (server/serve.mjs), which links two devices, shows the observer screen at /observe, and keeps every bomb's
# record in the teacher's folder. This machine is also the observer of the public server (set at /observe).
set -euo pipefail
cd "$(dirname "$0")"
TS_IP="$(tailscale ip -4 | head -n1)"
PORT="${PORT:-8090}"
NODE="$(command -v node || echo "$HOME/.local/bin/node")"
CONF="$HOME/.config/esl-bomb-squad"
# The teacher key (private): BOMB_TEACHER_KEY=… and, if wanted, BOMB_COTEACHER_KEY=…
if [ -f "$CONF/teacher.env" ]; then set -a; . "$CONF/teacher.env"; set +a; fi
export BOMB_RECORDS="${BOMB_RECORDS:-$HOME/teaching/grades/.bomb-squad}"
export BOMB_OBSERVER="${BOMB_OBSERVER:-$CONF/observer.json}"
# The Drive drop (records devices sent to the teacher's Google Drive, locked): tools/drive-drop/setup.mjs
export BOMB_DROP="${BOMB_DROP:-$CONF/drop.json}"
echo "Starting ESL Bomb Squad on http://${TS_IP}:${PORT}/ (tailnet-only)"
exec "$NODE" server/serve.mjs --port "$PORT" --host "$TS_IP"
