#!/bin/bash
# Make or edit one image on the user's own plan. No API key is read, so nothing is billed per image.
# usage: image.sh [--with gpt|nano] OUT.png "what to draw" [reference.png ...]   (references: gpt 5, nano 3)
# gpt  = GPT Image through the codex command (default). nano = Nano Banana through the agy command.
# Exit 3: that command is missing or signed out, use its web page (references/web.md). Exit 4: usage limit
# or no capacity. Exit 1: anything else. It never tries twice: a failed run may already have used quota.
set -euo pipefail
with=gpt; if [ "${1:-}" = --with ]; then with=${2:-}; shift 2; fi
[ $# -ge 2 ] || { sed -n '3p' "$0" >&2; exit 2; }
out=$1 prompt=$2; shift 2
case $with in gpt) cli=codex max=5 ;; nano) cli=agy max=3 ;; *) echo "--with takes gpt or nano" >&2; exit 2 ;; esac
[ ! -e "$out" ] || { echo "$out exists; choose another name" >&2; exit 1; }
[ $# -le "$max" ] || { echo "at most $max reference images with $with" >&2; exit 2; }
for f in "$@"; do [ -f "$f" ] || { echo "no such reference: $f" >&2; exit 2; }; done
whole() { echo "$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; }
signed_out() { echo "$cli is $1: use the web page, references/web.md" >&2; exit 3; }
command -v "$cli" >/dev/null || signed_out "not installed"
mkdir -p "$(dirname "$out")"; out=$(whole "$out")
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT; touch "$work/started"

fail() {
  echo "$cli made no image:" >&2; tail -c 1500 "$work/log" >&2
  if grep -qiE 'usage limit|rate.?limit|quota|RESOURCE_EXHAUSTED|429|503|no capacity' "$work/log"; then exit 4; fi
  if grep -qiE 'not (logged|signed) in|sign in again|log in again|401 unauthorized' "$work/log"; then exit 3; fi
  exit 1
}

if [ "$with" = gpt ]; then
  codex login status >/dev/null 2>&1 || signed_out "signed out"
  refs=(); for f in "$@"; do refs+=(-i "$(whole "$f")"); done
  # A small model at low effort only passes the request on; the picture comes from the image tool either way.
  # --ephemeral keeps the image data out of the session logs. Read-only: we take the file ourselves.
  env -u OPENAI_API_KEY timeout 400 codex exec --ephemeral --ignore-user-config --skip-git-repo-check \
    --sandbox read-only -m "${IMAGE_MODEL:-gpt-6-luna}" --effort low -C "$work" \
    ${refs[@]+"${refs[@]}"} -- - >"$work/log" 2>&1 <<PROMPT || fail
Call your image generation tool exactly once with the request below, word for word, then stop.${1:+ The
attached images are its reference images.} Do not draw with code, run commands or open files.

$prompt
PROMPT
  # The folder comes from codex's own header, never from what the model says, so parallel runs cannot mix.
  run=$(sed -n 's/^session id: //p' "$work/log" | head -1)
  made=(); [ -z "$run" ] || made=("$HOME/.codex/generated_images/$run")
else
  agy models >"$work/models" 2>&1 && grep -q '^gemini' "$work/models" || signed_out "signed out"
  list=; n=0; for f in "$@"; do n=$((n + 1)); list="$list
$n. $(whole "$f")"; done
  jq -cn --arg text "Generate exactly one image: call your image generator once with the request between the tags, word for word. Use no commands, web, or file edits.${list:+ Its reference images, in order:$list}
<request>
$prompt
</request>
Reply with only the absolute path of the saved image." \
    '{event:"user",message:{role:"user",content:$text}}' >"$work/ask"
  (cd "$work" && timeout 400 agy --input-format stream-json --output-format stream-json --mode accept-edits <ask >log 2>&1) || fail
  # agy hands the work to a helper with its own folder, so collect every folder this run's log names.
  brain=$HOME/.gemini/antigravity-cli/brain
  made=(); while read -r id; do if [ -d "$brain/$id" ]; then made+=("$brain/$id"); fi; done \
    < <(grep -oE '[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}' "$work/log" | sort -u)
fi

# Newest picture this run made (newer than its own request, so an attached reference is never taken).
got=; [ ${#made[@]} -eq 0 ] || got=$(find "${made[@]}" -type f -newer "$work/started" \
  \( -name '*.png' -o -name '*.jpg' -o -name '*.jpeg' -o -name '*.webp' \) -print0 2>/dev/null | xargs -0 ls -t 2>/dev/null | head -1) || true
[ -n "$got" ] || fail
# Nano Banana saves JPEG whatever the name says: convert to what was asked for.
case $out in *.jpg | *.jpeg) want=jpeg ;; *.webp) want=webp ;; *) want=png ;; esac
if [ "$(file -b --mime-type "$got")" = "image/$want" ]; then cp "$got" "$out"; else magick "$got" "$want:$out"; fi
magick identify -format '%f %wx%h %m, fully opaque: %[opaque]\n' "$out"
