# khuzama-edge

Worker on routes `khuzama.cc/*`, `www.khuzama.cc/*`, `store.khuzama.cc/*`, in front of the Pages project
`khuzama-gateway` (direct upload; its source is not in this repo). It edits the HTML on the way out:

- nav button "تبرّع الآن" → "أطايب خزامى" linking to https://store.khuzama.cc (the hero donate button stays)
- every "خزامة" → "خزامى"

When the Pages source gets these edits itself, delete this worker (or its routes) so the edits aren't applied twice.
