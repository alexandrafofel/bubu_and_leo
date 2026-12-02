#!/bin/bash
# Dublu-clic pe acest fisier: porneste jocul pe http://localhost:8765 si il deschide in Google Chrome.
# Fereastra Terminal trebuie sa ramana deschisa cat joci. Cand o inchizi, jocul de pe localhost se opreste.
cd "$(dirname "$0")" || exit 1
PORT=8765
URL="http://localhost:$PORT/bubu-si-leo-ouale-de-aur.html"

# Daca serverul ruleaza deja (alta fereastra Terminal), doar deschidem jocul.
if curl -s -o /dev/null "http://localhost:$PORT/"; then
  echo "Serverul ruleaza deja. Deschid jocul."
  open -a "Google Chrome" "$URL" 2>/dev/null || open "$URL"
  exit 0
fi

echo "Pornesc jocul pe $URL"
echo "Nu inchide aceasta fereastra cat joci."
( sleep 1; open -a "Google Chrome" "$URL" 2>/dev/null || open "$URL" ) &
exec python3 -m http.server "$PORT"
