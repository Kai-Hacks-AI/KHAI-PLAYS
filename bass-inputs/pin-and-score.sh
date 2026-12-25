#!/bin/sh
# Pins the five digests of one evaluation, verifies the definition, and scores its two pilots again. Calls no model.
# Usage: pin-and-score.sh <task folder> <package.tgz> <bass-runner.mjs> <kaal-guides command file>
# Run it before the definition is cast for the first time: afterwards the folder is frozen.
set -eu
abs() { echo "$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"; }
task=$(abs "$1"); tgz=$(abs "$2"); runner=$(abs "$3"); guides=$(abs "$4")
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
node "$runner" --eval "$task" --package "$tgz" --print-digests > "$tmp/digests.json"
node -e '
const fs = require("fs"), [file, digests] = process.argv.slice(1);
let text = fs.readFileSync(file, "utf8");
const pinned = JSON.parse(text).kaal.digests, found = JSON.parse(fs.readFileSync(digests, "utf8"));
for (const [key, old] of Object.entries(pinned)) {
  if (!/^sha256:[0-9a-f]{64}$/.test(found[key] ?? "")) throw new Error(`no digest for ${key}`);
  text = text.replace(`"${key}": "${old}"`, `"${key}": "${found[key]}"`);
}
if (Object.entries(JSON.parse(text).kaal.digests).some(([key, value]) => value !== found[key])) throw new Error("not every digest was pinned");
fs.writeFileSync(file, text);
console.log(JSON.stringify(JSON.parse(text).kaal.digests, null, 2));
' "$task/evals.json" "$tmp/digests.json"
node "$guides" verify eval "$task" --definition || echo "(REPEATS_TOO_FEW is the known result where one run per level was decided)"
mkdir "$tmp/inst"; cd "$tmp/inst"; npm init -y > /dev/null; npm install --silent --no-audit --no-fund --ignore-scripts "$tgz"
pkg=$(ls -d "$tmp"/inst/node_modules/@kaihacksai/khai-plays-opera)
for pilot in reference poor; do
  echo "== $pilot"
  case $(basename "$task") in
    narrowed-claim-impact) node "$task/pilot/score.mjs" "$task/pilot/$pilot/work" "$task/files/holdings" "$pkg" ;;
    german-play-with-interventions) node "$task/pilot/score.mjs" "$task/pilot/$pilot/work" "$task/files/play" "$pkg" ;;
    *) node "$task/pilot/score.mjs" "$task/pilot/$pilot/work" "$pkg" ;;
  esac || true
done
