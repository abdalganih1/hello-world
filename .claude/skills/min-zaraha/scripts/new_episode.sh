#!/usr/bin/env bash
# Start a new «مين زرعها براسك؟» episode from the skill's kit (works inside or outside the owner's repository).
# Usage:
#   bash .claude/skills/khwarizmosphere/scripts/new_episode.sh seed-05-wifi 5 "الواي فاي 📶" "Wi-Fi Myth"
#   SRC=seed-04-rice bash .../new_episode.sh ...     # copy an existing episode folder instead of the kit
# Then: voice/script.json -> voice -> build/*.js -> js/scenes.js -> stills -> render -> cover -> review.
set -euo pipefail
DST=${1:?folder, e.g. seed-05-wifi}; EP=${2:?episode number}; TITLE=${3:?cover title (Arabic)}; EN=${4:?English name}
HERE=$(cd "$(dirname "$0")/.." && pwd); SRC=${SRC:-$HERE/kit}; OUT="$DST.mp4"
[ -d "$SRC" ] || { echo "no $SRC" >&2; exit 1; }
[ -e "$DST" ] && { echo "$DST already exists" >&2; exit 1; }
mkdir -p "$DST"
tar -C "$SRC" --exclude=node_modules --exclude='*.mp4' --exclude=cover.png --exclude='build/frames' --exclude='build/*.wav' \
    --exclude='build/events.json' --exclude='audio' --exclude='voice/takes_*' --exclude='voice/timeline.json' --exclude=review \
    --exclude=README.md --exclude=caption.md --exclude=voice_script.md -cf - . | tar -C "$DST" -xf -
mkdir -p "$DST/audio/george"
[ -d /opt/node22/lib/node_modules/playwright ] && ln -sfn /opt/node22/lib/node_modules "$DST/node_modules"
python3 - "$DST" "$EP" "$TITLE" "$EN" "$OUT" <<'EOF'
import json, os, re, sys
dst, ep, title, en, out = sys.argv[1:]
def sub(path, pat, rep):
    p = os.path.join(dst, path)
    if not os.path.exists(p): return
    s = open(p, encoding="utf8").read(); s2 = re.sub(pat, rep, s); open(p, "w", encoding="utf8").write(s2)
for f in ["js/scenes.js", "build/head.js", "build/main.js"]: sub(f, r"window\.EPISODE = \d+;", f"window.EPISODE = {ep};")
sub("render.mjs", r'const OUT = path\.join\(dir, "[^"]+"\);', f'const OUT = path.join(dir, "{out}");')
cover = "window.COVER = " + json.dumps({"ep": int(ep), "title": title, "en": en}, ensure_ascii=False) + ";"
sub("cover.html", r"window\.COVER = \{.*?\};", lambda m: cover)
sub("cover.html", r"<title>.*?</title>", f"<title>{en} · cover</title>")
sub("reel.html", r"<title>.*?</title>", f"<title>{en} · مين زرعها براسك؟</title>")
EOF
cat <<MSG
$DST is ready (from $SRC; the scenes are still the rice episode, as a worked example).
Next (see SKILL.md §3):
  1. voice/script.json        ~8 lines: hook (instant) · compare ×3 · tip · who · summary · outro; cap = the spoken words
  2. voice                    VIBI_API_KEY=... python3 tools/vibi_voice.py --field fusha --takes 1
                              TAIL=1.6 TEMPO=1.15 SQUEEZE=0.14 VOICE_SRC=fusha python3 tools/build_voice.py    (~40 s)
  3. scenes                   build/head.js (EPISODE, BADGE_AT) · build/table.js (ROWS) · build/main.js (drawings + scenes) · build/outro.js
                              cat build/common.js build/head.js build/table.js build/main.js build/outro.js > js/scenes.js
  4. stills, render, cover    STILLS=... STILLS_DIR=... node render.mjs ; node render.mjs ; node cover.mjs
  5. README.md (facts + sources), caption.md (one line + 3 hashtags), voice_script.md
MSG
