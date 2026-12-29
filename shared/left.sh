#!/bin/bash
# What is left on the plans that make pictures: one line each. Flow, Vids and Flow Music show theirs on their page only.
# usage: left.sh [gpt] [nano]      (both when none is given; nano takes up to 40 seconds)
set -u
[ $# -gt 0 ] || set -- gpt nano
show() { # name, provider, jq filter giving "percent used|when it resets"
  local got
  got=$(codexbar usage --provider "$2" --json 2>/dev/null | jq -er "$3" 2>/dev/null) || { echo "$1: could not be read"; return; }
  while IFS='|' read -r label used reset; do
    printf '%s, %s: %.0f%% left, resets %s\n' "$1" "$label" "$(echo "100 - $used" | bc -l)" "$(date -jf '%Y-%m-%dT%H:%M:%SZ' -u "$reset" '+%s' 2>/dev/null | xargs -I{} date -r {} '+%a %d %b %H:%M')"
  done <<<"$got"
}
for one in "$@"; do
  case $one in
    gpt) show "ChatGPT plan" codex '.[0].usage | [["5 hours", .primary], ["week", .secondary]][] | select(.[1]) | "\(.[0])|\(.[1].usedPercent)|\(.[1].resetsAt)"' ;;
    nano) show "Google plan, Gemini" antigravity '.[0].usage.extraRateWindows[] | select(.id | contains("-gemini-")) | "\(if .window.windowMinutes == 300 then "5 hours" else "week" end)|\(.window.usedPercent)|\(.window.resetsAt // "")"' ;;
    *) echo "gpt or nano" >&2; exit 2 ;;
  esac
done
