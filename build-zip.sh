#!/bin/sh
# Rebuilds the beta download from the extension folder.
set -e
site="$(cd "$(dirname "$0")" && pwd)"
rm -f "$site/amplify-for-youtube-beta.zip"
cd "${1:-$site/../project-tube}"
zip -qr "$site/amplify-for-youtube-beta.zip" manifest.json src icons -x '*.py' '*.DS_Store'
