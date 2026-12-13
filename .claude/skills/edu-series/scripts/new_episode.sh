#!/usr/bin/env bash
# Scaffold a new episode folder by copying the latest approved episode of the same series, without its media.
# Usage (from the repository root):
#   bash .claude/skills/edu-series/scripts/new_episode.sh khwarizmo trie-reel 19 "الشجرة البادئة" "Trie"
#   bash .claude/skills/edu-series/scripts/new_episode.sh seed seed-05-wifi 5 "الواي فاي 📶" "Wi-Fi Myth"
#   SRC=bst-reel bash .../new_episode.sh khwarizmo ...      # copy from another episode instead of the default
# Then: rewrite voice/script.json, generate the voice, rewrite the scenes (build/*.js -> js/scenes.js), render.
set -euo pipefail
SERIES=${1:?khwarizmo|seed}; DST=${2:?folder}; EP=${3:?episode number}; TITLE=${4:?cover title}; EN=${5:?English name}
case "$SERIES" in
  khwarizmo) SRC=${SRC:-heap-reel}; OUT="${DST%-reel}-khwarizmo.mp4" ;;
  seed)      SRC=${SRC:-seed-04-rice}; OUT="$DST.mp4" ;;
  *) echo "series must be khwarizmo or seed" >&2; exit 1 ;;
esac
[ -d "$SRC" ] || { echo "no $SRC here: run from the repository root" >&2; exit 1; }
[ -e "$DST" ] && { echo "$DST already exists" >&2; exit 1; }

mkdir -p "$DST"
# everything except media, caches, frames and the node_modules link
tar -C "$SRC" --exclude=node_modules --exclude='*.mp4' --exclude=cover.png --exclude='build/frames' --exclude='build/stills' \
    --exclude='build/*.wav' --exclude='build/events.json' --exclude='audio/george/*' --exclude='audio/cache' \
    --exclude='audio/variants_cache' --exclude=review -cf - . | tar -C "$DST" -xf -
mkdir -p "$DST/audio/george"
rm -f "$DST"/voice/takes_*.json
ln -sfn /opt/node22/lib/node_modules "$DST/node_modules"

python3 - "$DST" "$EP" "$TITLE" "$EN" "$OUT" <<'EOF'
import json, os, re, sys
dst, ep, title, en, out = sys.argv[1:]
def sub(path, pat, rep):
    p = os.path.join(dst, path)
    if not os.path.exists(p): return
    s = open(p, encoding="utf8").read(); s2 = re.sub(pat, rep, s); open(p, "w", encoding="utf8").write(s2)
    print(("  updated " if s2 != s else "  (no match) ") + path)
for f in ["js/scenes.js", "build/head.js", "build/main.js"]:
    sub(f, r"window\.EPISODE = \d+;", f"window.EPISODE = {ep};")
sub("render.mjs", r'const OUT = path\.join\(dir, "[^"]+"\);', f'const OUT = path.join(dir, "{out}");')
cover = "window.COVER = " + json.dumps({"ep": int(ep), "title": title, "en": en, "pose": "hero", "poseH": 760}, ensure_ascii=False) + ";"
sub("cover.html", r"window\.COVER = \{.*?\};", lambda m: cover)
EOF

cat <<MSG
$DST is ready (copied from $SRC, media left out).
Next:
  1. voice/script.json      new lines (scene, text, fusha, cap; hook "instant": true)
  2. voice                  python3 tools/vibi_voice.py --field fusha --takes 2 && VOICE_SRC=fusha python3 tools/build_voice.py
  3. scenes                 rewrite build/*.js (or js/scenes.js), keep SCENES.order and collectSfx in step
  4. README.md, caption.md, voice_script.md   still describe $SRC: rewrite them
  5. node render.mjs && node cover.mjs, then review.py
MSG
