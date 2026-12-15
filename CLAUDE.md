# CLAUDE.md

This repository holds short vertical videos (Instagram Reels, 1080x1920) that Claude builds in code for the owner
(عبد الغني الحمدي · abdalgani.com). The user writes in Syrian Arabic; answer in Syrian Arabic.

**Before any video / reel / motion / logo-animation / awareness-video request, load the project skill
`reels-video` (`.claude/skills/reels-video/SKILL.md`) and follow it.** It records the user's taste and every
mistake already made, so the first result is the right one. The key rules:

- Deliver a finished video, not a production kit. Decide creatively; don't stall on questions.
- Default: no voiceover: on-screen Arabic text + an original synthesized music bed + synced SFX.
  When a voiceover is wanted, load the skill `george-voice` (`.claude/skills/george-voice/SKILL.md`): it is the approved setup
  (George via vibi.pro, eleven_v4, simple MSA with full tashkeel, English terms in Latin letters). The key `VIBI_API_KEY` never goes in a file.
- Strong, detailed motion, but every element lands in a fixed position; the frame never shifts.
- Review the rendered mp4 with `.claude/skills/reels-video/scripts/review.py` before delivering.

For the two educational series «خوارزموسفير» (host خوارزمو) and «مين زرعها براسك؟» (host the blue seedling), also load
`edu-series` (`.claude/skills/edu-series/SKILL.md`): episode templates, voice, headlines, motion, characters, colours, cover and caption.
`bash .claude/skills/edu-series/scripts/new_episode.sh` starts a new episode from the latest one.
For «خوارزموسفير» episodes and covers, load `khwarizmosphere` (`.claude/skills/khwarizmosphere/SKILL.md`) first: it is newer and wins
(≤ 60 s, simple, approved tashkeel, a self-contained kit, and `scripts/covers.mjs` for one or all covers).
For «مين زرعها براسك؟» episodes, cuts and covers, load `min-zaraha` (`.claude/skills/min-zaraha/SKILL.md`) first, the same way.

Reference projects (copy from these, don't start from zero):

- `techno-injaz-intro/`: cinematic WebGL logo intro (shaders, HDR post, 3D Earth, hologram build, launch).
- `sham-cash-awareness/video/`: animated awareness slides on a fixed grid with music and a designer-credit footer.

Commit and push every deliverable; `node_modules` (a symlink to the global playwright) and `build/` stay untracked.
