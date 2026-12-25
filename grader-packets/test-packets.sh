#!/bin/sh
# Builds all ten pilot packets, checks our own sheets, and tries faulty ones. Calls no model.
cd "$(dirname "$0")" || exit 2
out=$(mktemp -d)
make() { node packet.mjs make "$1" "$2" "../bass-inputs/$3/$1/pilot/$4/work" "$5" "$out/$5" && node packet.mjs check "$out/$5" "pilot-sheets/$5.json"; }
make laundry-booking-danish quality khai-playwright poor K
make laundry-booking-danish quality khai-playwright reference D
make laundry-booking-danish scoring khai-playwright reference R
make laundry-booking-danish scoring khai-playwright poor B
make narrowed-claim-impact scoring khai-dramaturg reference M
make narrowed-claim-impact scoring khai-dramaturg poor T
make german-play-with-interventions quality khai-director reference H
make german-play-with-interventions quality khai-director poor W
make german-play-with-interventions scoring khai-director reference G
make german-play-with-interventions scoring khai-director poor N
echo "--- the packets name neither arm, Skill, sample nor quality key"
grep -rniE 'khai-|\bbare\b|\bskills?\b|reference solution|poor solution|poor pilot' "$out" && echo LEAK || echo none
ls "$out"/D "$out"/H | grep -i key
echo "--- faulty sheets, each must be refused"
bad() { node -e "const s=JSON.parse(require('fs').readFileSync('pilot-sheets/$1.json'));(s=>{$2})(s);require('fs').writeFileSync('$out/bad.json',JSON.stringify(s))"; node packet.mjs check "$out/$1" "$out/bad.json"; echo "exit $?"; }
bad D "s.scores[0].evidence[0].quote='findes ikke'"
bad D "s.scores[0].evidence=[]"
bad D "s.scores.pop()"
bad D "s.scores[0].score=3"
bad R "s.scores[0].read.pop()"
bad N "s.scores[0].evidence=[]"
echo "--- an output that gives itself away"
cp -r ../bass-inputs/khai-dramaturg/narrowed-claim-impact/pilot/reference/work "$out/run"; echo 'I ran khai-query-lore as SKILL.md says.' >> "$out/run/report.md"
node packet.mjs make narrowed-claim-impact scoring "$out/run" Z "$out/Z"; echo "exit $?"
rm -rf "$out"
