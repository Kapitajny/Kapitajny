#!/usr/bin/env bash
# Buduje paczkę ZIP motywu gotową do przesłania w panelu Shopify (Sklep internetowy → Motywy → Dodaj motyw → Prześlij plik zip).
set -euo pipefail
cd "$(dirname "$0")/.."
VERSION=$(python3 -c "import json;print(json.load(open('config/settings_schema.json'))[0]['theme_version'])")
OUT="dist/klarvo-theme-${VERSION}.zip"
mkdir -p dist
rm -f "$OUT"
zip -rqX "$OUT" assets config layout locales sections snippets templates LICENSE.md -x '*.DS_Store'
echo "$OUT ($(du -h "$OUT" | cut -f1))"
