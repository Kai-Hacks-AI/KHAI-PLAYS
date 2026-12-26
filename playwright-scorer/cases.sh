#!/usr/bin/env bash
# Usage: bash cases.sh <score.mjs> <repository folder with the #427 files> <installed package folder>
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
E=$2/playmaking/opera/skills/khai-playwright/evaluation/bass-1/laundry-booking-danish/pilot; PK=$3; S=$1
sc(){ node $S $1 $PK | node -e 'const j=JSON.parse(require("fs").readFileSync(0));console.log(j.map(x=>x.assertion+":"+x.passed).join(" "),"|",j[2].evidence)'; }
k(){ rm -rf $TMP/c; cp -r $E/reference/work $TMP/c; printf '\n%b\n' "$3" >> $TMP/c/${4:-piece.md}; r=$(node $S $TMP/c $PK | node -e 'const j=JSON.parse(require("fs").readFileSync(0));console.log(j[2].passed+" "+j[2].evidence)'); [ "${r%% *}" = "$1" ] && echo "ok    $2" || echo "WRONG $2: $r"; }
echo "reference $(sc $E/reference/work)"; echo "poor $(sc $E/poor/work)"
k false "missing def, full" '[x][none]'
k false "missing def, collapsed" '[none][]'
k false "def to missing file" '[x][d]\n\n[d]: nix.md'
k false "def to missing heading" '[x][d]\n\n[d]: place.md#nix'
k false "shortcut to missing heading" '[d]\n\n[d]: place.md#nix'
k false "unused def to missing file" '[d]: nix.md'
k false "inline with title" '[x](nix.md "Titel")'
k false "inline angle, space" '[x](<nix nix.md>)'
k false "image" '![x](nix.png)'
k false "def in quote" '> [x][d]\n>\n> [d]: nix.md'
k false "def target on next line" '[x][d]\n\n[d]:\n  nix.md'
k false "nested brackets" '[et [x] y](nix.md)'
k true "valid full, collapsed, shortcut" '[x][d], [d][] og [d]\n\n[d]: place.md'
k true "valid inline with title" '[x](place.md "Titel")'
k true "valid angle" '[x](<place.md>)'
k true "valid def in quote" '> [x][d]\n>\n> [d]: place.md'
k true "valid def target on next line" '[x][d]\n\n[d]:\n  place.md'
k true "code span" 'Skriv `[a](nix.md)` her.'
k true "code block" '```\n[a](nix.md)\n```'
k true "plain brackets" 'Det er [nix] her.'
k true "web address" '[x](https://example.com/a.md)'
