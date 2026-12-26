#!/usr/bin/env bash
# Runs the scene driver on every packet with the stand-in program. No model is called.
#   bash rehearse.sh <packets folder> <folder with scene-driver.mjs> <new output folder>
# The stand-in, seat-only-agent.mjs, knows only seat.txt and must reach every file of its seat.
set -euo pipefail
packets=$(cd "$1" && pwd); tools=$(cd "$2" && pwd); out=$3; agent=$(cd "$(dirname "$0")" && pwd)/seat-only-agent.mjs; node=$(command -v node)
[ ! -e "$out" ] || { echo "$out exists already"; exit 2; }
(cd "$packets" && sha256sum --quiet -c SHA256SUMS)
n=0; failed=0
for p in "$packets"/p-*/; do
  id=$(basename "$p"); n=$((n + 1))
  if ! node "$tools/scene-driver.mjs" --scene-id "$id" --out-dir "$out/$id" --agent-cmd "$node" \
    --first-arg="$agent" --first-arg=--append-system-prompt-file --first-arg="$packets/seat.txt" \
    --next-arg="$agent" --next-arg=--append-system-prompt-file --next-arg="$packets/seat.txt" \
    --model stub-model-1 --program-version 2.0.0-stub \
    --director-dir "$p/director" --performer-a-dir "$p/performer-a" --performer-b-dir "$p/performer-b" \
    --opening-prompt "$(cat "$p/opening.txt")" --max-turns 12 > "$out.log" 2>&1
  then failed=$((failed + 1)); echo "FAIL $id: $(cat "$out.log")"; fi
done
rm -f "$out.log"
# What each seat got must be the packet, byte for byte, and the Director the opening.
python3 - "$packets" "$out" <<'P'
import hashlib, json, pathlib, sys
packets, out = map(pathlib.Path, sys.argv[1:])
bad = 0
for p in sorted(packets.glob("p-*")):
    log = json.loads((out / p.name / "scene-run.json").read_text("utf-8"))
    for seat, meta in log["seats"].items():
        want = {f.relative_to(p / seat).as_posix(): hashlib.sha256(f.read_bytes()).hexdigest() for f in (p / seat).rglob("*") if f.is_file()}
        got = {f["path"]: f["sha256"] for f in meta["staged_files"]}
        if want != got: bad += 1; print("DIFFERENT", p.name, seat)
    first = json.loads(next((out / p.name / "raw").glob("*director-t0*stdin*")).read_text("utf-8"))
    if first["opening_prompt"] != (p / "opening.txt").read_text("utf-8").rstrip("\n"): bad += 1; print("OPENING", p.name)
    if log["cast_turns_completed"] != 12 or log["harness_faults"] or log["undelivered_cues"]: bad += 1; print("RUN", p.name, log["cast_turns_completed"], log["harness_faults"], log["undelivered_cues"])
print("seat files and openings:", "all as in the packets" if not bad else f"{bad} wrong")
sys.exit(1 if bad else 0)
P
echo "$n packets, $failed failed"; [ "$failed" = 0 ]
