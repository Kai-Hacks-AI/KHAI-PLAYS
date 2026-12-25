#!/bin/sh
# Checks a run folder before the session starts. Calls no model.
# sh preflight.sh <run folder> <bare|agents|skill|script>
# Exit 0: the folder gives exactly what the level allows. Exit 1: it does not. Exit 2: wrong use.
dir=$(cd "$1" 2>/dev/null && pwd -P) || { echo "no such folder"; exit 2; }
case "$2" in bare|agents|skill|script) ;; *) echo "level: bare, agents, skill or script"; exit 2;; esac
bad=0; say() { echo "$1"; bad=1; }
up=$dir
while :; do
  for name in CLAUDE.md CLAUDE.local.md .claude/CLAUDE.md .claude/AGENTS.md; do [ -e "${up%/}/$name" ] && say "remove: ${up%/}/$name"; done
  if [ "$up" != "$dir" ]; then for name in AGENTS.md .claude .mcp.json; do [ -e "${up%/}/$name" ] && say "a parent folder leaks: ${up%/}/$name"; done; fi
  [ "$up" = / ] && break
  up=$(dirname "$up")
done
if [ "$2" = bare ]; then [ -e "$dir/AGENTS.md" ] && say "bare must not have AGENTS.md"
else [ -f "$dir/AGENTS.md" ] || say "$2 needs AGENTS.md"; fi
case "$2" in
  bare|agents) [ -e "$dir/.claude" ] && say "$2 must not have .claude/"; [ -e "$dir/node_modules" ] && say "$2 must not have node_modules/";;
  skill) [ -n "$(find "$dir/.claude/skills" -name SKILL.md 2>/dev/null)" ] || say "skill needs a SKILL.md under .claude/skills/"
         [ -e "$dir/node_modules" ] && say "skill must not have node_modules/"
         [ -n "$(find "$dir/.claude/skills" -name '*.js' -o -name '*.mjs' -o -name '*.ts' 2>/dev/null)" ] && say "skill must not have scripts";;
  script) [ -n "$(find "$dir/.claude/skills" -name SKILL.md 2>/dev/null)" ] || say "script needs a SKILL.md under .claude/skills/"
          [ -d "$dir/node_modules/@kaihacksai/khai-plays-opera" ] || say "script needs the installed package";;
esac
[ -n "$(find "$dir" \( -name node_modules -prune \) -o \( -path '*/pilot/*' -o -name key.md -o -name key.json -o -name evals.json -o -path '*/10-intent/*' \) -print 2>/dev/null)" ] && say "an answer key, a definition or an intent lies in the folder"
config=${CLAUDE_CONFIG_DIR:-}
if [ -z "$config" ]; then say "set CLAUDE_CONFIG_DIR to a new empty folder, otherwise ~/.claude is read"
elif [ -n "$(find "$config" \( -name CLAUDE.md -o -name AGENTS.md -o -name SKILL.md -o -name settings.json \) 2>/dev/null)" ]; then say "CLAUDE_CONFIG_DIR is not empty of instructions"; fi
[ "${CLAUDE_CODE_DISABLE_AUTO_MEMORY:-}" = 1 ] || say "set CLAUDE_CODE_DISABLE_AUTO_MEMORY=1"
[ $bad = 0 ] && echo "ready: $2"
exit $bad
