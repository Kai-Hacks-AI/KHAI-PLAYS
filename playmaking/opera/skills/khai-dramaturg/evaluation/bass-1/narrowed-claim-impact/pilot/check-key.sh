#!/bin/sh
# Compares the answer key with the trusted Dramaturg tools. Usage: check-key.sh <holdings> <key.json> <installed skills folder>
set -e
W=$(mktemp -d); cp -r "$1" "$W/h"; cd "$W/h"; git init -q; git -c user.name=t -c user.email=t@example.invalid add -A; git -c user.name=t -c user.email=t@example.invalid commit -qm a
node "$3/khai-dramaturg/scripts/build-lore-index.js" --repo . --revision "$(git rev-parse HEAD)" > "$W/i.json" || echo "index exit $? (expected 1: the lender is absent)"
node "$3/khai-dramaturg/scripts/query-lore.js" --index "$W/i.json" --kind claim --key 'patterns/night-watch/sourcebook.md#relief-before-fatigue' > "$W/q.json" || echo "query exit $?"
node "$3/khai-dramaturg/scripts/query-lore.js" --index "$W/i.json" --kind publication --key 'doi:10.5555/nw.1987.041' > "$W/p.json" || echo "publication query exit $?"
node -e '
const r=f=>JSON.parse(require("fs").readFileSync(f)),q=r(process.argv[1]).reverse,k=r(process.argv[2]),i=r(process.argv[3]);
const P=a=>[...new Set(a.map(x=>/plays\/([^/]+)\/play\.md$/.exec(x.split("#")[0])?.[1]).filter(Boolean))].sort();
const d=P(q.definite),o=P(q.optional).filter(x=>!d.includes(x)),s=(a,b)=>JSON.stringify(a)===JSON.stringify([...b].sort());
console.log("documents",i.documents.length,"diagnostics",[...new Set(i.diagnostics.map(x=>x.code))].join(",")||"-","gaps",JSON.stringify(i.gaps).slice(0,300));
console.log("certain",s(d,k.certain),d.join(" "));console.log("possible",s(o,k.possible),o.join(" "));' "$W/q.json" "$2" "$W/i.json"
node -e 'const p=JSON.parse(require("fs").readFileSync(process.argv[1]));console.log("exact",JSON.stringify(p.exactPublications).slice(0,700));console.log("leads",JSON.stringify(p.bibliographyLeads).slice(0,500))' "$W/p.json"
node "$3/khai-playwright/scripts/check-object.js" $(git ls-files | grep -vE 'sourcebook|README|house.md') > "$W/o.txt" 2>&1; echo "object check $?, $(grep -c passed "$W/o.txt") passed"
