#!/bin/sh
# ./files.sh <من> <إلى>: ملفات برنامج المحل اللي بيحملها تطبيق الأندرويد جوّاه، ومعها files.txt ببصماتها (بيقراها ليعرف إذا نزلت نسخة جديدة).
set -e
FILES="index.html core.js app.js style.css manifest.webmanifest icon.svg icon-192.png icon-512.png vendor/qrcode.js vendor/zxing.js vendor/zxing_reader.wasm"
mkdir -p "$2/vendor"
if [ "$1" != "$2" ]; then for f in $FILES; do cp "$1/$f" "$2/$f"; done; fi
cd "$2" && sha256sum $FILES > files.txt
