#!/bin/bash
# Serves the coloring app on your Wi-Fi so the iPad can open it.
cd "$(dirname "$0")"
PORT=8090
while lsof -nP -iTCP:$PORT -sTCP:LISTEN >/dev/null 2>&1; do PORT=$((PORT+1)); done
IP=$(ipconfig getifaddr en0 || ipconfig getifaddr en1)
echo ""
echo "  🎨 On the iPad (same Wi-Fi), open Safari and go to:"
echo ""
echo "      http://$IP:$PORT"
echo ""
echo "  Then tap Share → Add to Home Screen."
echo "  Press Ctrl+C here to stop."
echo ""
python3 -m http.server $PORT
