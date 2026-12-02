#!/usr/bin/env bash
# Builds purrivo/theme/assets/purrivo-sans.woff2 from Bricolage Grotesque (SIL OFL 1.1).
# Keeps the optical-size (12–96) and weight (400–700) axes, pins width to 100,
# and subsets to Basic Latin + Latin-1 + Polish letters + typographic punctuation (~65 KB).
# Requires: pip install fonttools brotli
set -euo pipefail
cd "$(dirname "$0")/../.."
TMP="$(mktemp -d)"
curl -sSfL -o "$TMP/full.ttf" "https://raw.githubusercontent.com/google/fonts/main/ofl/bricolagegrotesque/BricolageGrotesque%5Bopsz,wdth,wght%5D.ttf"
python3 -I -m fontTools.varLib.instancer "$TMP/full.ttf" wght=400:700 wdth=100 opsz=12:96 -o "$TMP/inst.ttf" -q
python3 -I -m fontTools.subset "$TMP/inst.ttf" \
  --output-file=theme/assets/purrivo-sans.woff2 --flavor=woff2 \
  --layout-features='kern,liga,calt,tnum,locl,ccmp,mark,mkmk' \
  --unicodes="U+0020-007E,U+00A0-00FF,U+0104-0107,U+0118-0119,U+0141-0144,U+015A-015B,U+0179-017C,U+2013-2014,U+2018-201E,U+2022,U+2026,U+20AC,U+2122,U+2212"
rm -rf "$TMP"
ls -la theme/assets/purrivo-sans.woff2
