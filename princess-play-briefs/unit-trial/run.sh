#!/usr/bin/env bash
# Runs the acceptance command of both Princess Plays on two trial Plays, in a clone of its own. No model is called.
# Usage: run.sh <clone of KHAI-PLAYS that holds the revisions below> <new empty folder>
# The three node_modules folders come from `npm ci --ignore-scripts`; set MODULES to a clone that already has them.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); source=$(cd "$1" && pwd); work=$2
test ! -e "$work"
git clone -q --shared --no-checkout "$source" "$work"; cd "$work"
test "$(git rev-parse --show-toplevel)" = "$(pwd -P)"; git remote remove origin
# Fixed names and dates, so that everybody gets the same commit.
export GIT_AUTHOR_NAME=trial GIT_AUTHOR_EMAIL=trial@example.invalid GIT_COMMITTER_NAME=trial GIT_COMMITTER_EMAIL=trial@example.invalid
export GIT_AUTHOR_DATE='2026-12-28T00:00:00Z' GIT_COMMITTER_DATE='2026-12-28T00:00:00Z'
git checkout -q --detach 19757b606256e1175e366da5550e39695621021f          # repertoire
git merge -q --no-edit -m 'briefs of the Grimm Play, #555' 88305047a74ed24518dd9626e859ccfbfa911a88
git merge -q --no-edit -m 'briefs of the Andersen Play, #556' d58e196750d7804aa1ea333283206009aafd7fc9
git checkout -q 49c542b47753a6d5d838e72b556c00307c76368a -- patterns/grimm   # both lenses, as they are cast
git checkout -q 1a20127277f316c167f6164ad63f6ef754a471d1 -- patterns/andersen
git add -A; git commit -qm 'both lenses'
for play in grimm andersen; do python3 "$here/make-trial-plays.py" $play; done
git add -A; git commit -qm 'two trial Plays'; revision=$(git rev-parse HEAD)
printf 'node_modules\n' >> .git/info/exclude
for folder in skills/khai-playwright skills/khai-dramaturg shared/lang-check; do
  folder=playmaking/opera/$folder
  if [ -n "${MODULES:-}" ]; then ln -s "$MODULES/$folder/node_modules" "$folder/node_modules"; else npm ci --ignore-scripts --silent --prefix "$folder"; fi
done
failed=0
for pair in grimm:andersen andersen:grimm; do
  set -- node "$here/../../check-unit-source/check-unit.mjs" "plays/${pair%:*}-play" --repo . --revision "$revision" --kind play --allow-new-form --expect-legacy-gaps 1 --check-o10 --other-play "plays/${pair#*:}-play"
  echo "\$ node check-unit.mjs ${*:3}"
  code=0; "$@" || code=$?; echo "exit code $code"; [ $code = 0 ] || failed=1
done
exit $failed
