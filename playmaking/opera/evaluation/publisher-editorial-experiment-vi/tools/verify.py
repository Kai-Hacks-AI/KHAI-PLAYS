"""Coordinator tooling for Experiment VI (technical delivery only; no editorial judgement).

Commands
  render-m      <source> <out.md>                     arm M: phase filter + fixed rendering
  assemble-live <source> <released-dir> <out-dir>     interleave unchanged Human turns with released Performer messages
  check-captured <source> <edition.md> <record.json>  verification facts for a captured edition (E1, E2, E2 revised, C)
  check-live    <source> <assembled-dir>              verification facts for an assembled live edition
  selftest                                            run the tool against synthetic editions built from the corpus

<released-dir> holds, for each Performer message mNN released by the live Editor, mNN.md (the released text, possibly
empty) and mNN.json (its record). Results are printed as JSON; exit status 1 means at least one check failed. The checks
report facts for the Reviewer; they do not judge editorial quality.
"""
import json
import re
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CORPUS = ROOT / "corpus"
TURNS = json.loads((ROOT / "human-turns.json").read_text(encoding="utf-8"))["sources"]
PLAY_TITLE = {"i-g": "A Name on the Door", "ii-v2": "A Name on the Door", "ii-g2": "A Name on the Door", "iii-4.1": "A Name on the Door",
              "iv-d2": "The Tables Are Set", "iv-d3": "The Tables Are Set"}


def load(source):
    data = json.loads((CORPUS / source / "source.json").read_text(encoding="utf-8"))
    return data, {m["id"]: m for m in data["messages"]}


def label(data):
    return "actual" if data["human"].startswith("actual") else "simulated"


def render_human(text, who):
    """Fixed house setting for a Human message: a labelled blockquote. Wording is untouched."""
    lines = [f"> **Participant ({who}):**", ">"]
    lines += [("> " + line) if line.strip() else ">" for line in text.strip("\n").split("\n")]
    return "\n".join(lines)


def unrender_human(block):
    lines = block.split("\n")[2:]
    return "\n".join(line[2:] if line.startswith("> ") else "" for line in lines)


def words(text):
    """Comparison form for 'wording unchanged, setting may change': drop emphasis/quote markup, collapse whitespace."""
    text = re.sub(r"[*_>#`]", "", text)
    return re.sub(r"\s+", " ", text).strip()


def classify(source):
    t = TURNS[source]
    return {h["message"]: h for h in t["human"]}, set(t["operationalPerformer"])


# ---------------------------------------------------------------- arm M
def render_m(source):
    data, _ = load(source)
    who = label(data)
    parts = [f"# {PLAY_TITLE[source]}"]
    for m in data["messages"]:
        if m["role"] == "Performer" and m.get("phase") == "commentary":
            continue
        if m.get("archive_section") == "After the Performance":
            continue
        parts.append(render_human(m["text"], who) if m["role"] == "Human" else m["text"].strip("\n"))
    return "\n\n".join(parts) + "\n"


# ---------------------------------------------------------------- shared record checks
def residue(text, spans):
    """Return what remains of text after removing every span once; coverage holds if only markup/space remains."""
    for s in sorted(spans, key=len, reverse=True):
        if s and s in text:
            text = text.replace(s, "", 1)
    return words(re.sub(r"[\s.,;:!?\-—–…\"“”‘’()\[\]]", " ", text))


def check_passages(record, edition_text, msgs, allowed=None):
    out = []
    joined = "\n\n".join(p.get("edition", "") for p in record.get("passages", []))
    out.append(("reconstruction", joined.strip() == edition_text.strip(), None))
    bad_spans = []
    for p in record.get("passages", []):
        if p.get("treatment") == "bridging" and p.get("from"):
            bad_spans.append(("bridging-with-source", p.get("n")))
        for f in p.get("from", []):
            mid = f.get("message")
            if allowed is not None and mid not in allowed:
                bad_spans.append(("span-outside-message", mid))
            elif mid not in msgs or f.get("span", "") not in msgs[mid]["text"]:
                bad_spans.append(("span-not-found", mid, f.get("span", "")[:80]))
    for o in record.get("omissions", []):
        mid = o.get("message")
        if mid not in msgs or o.get("span", "") not in msgs[mid]["text"]:
            bad_spans.append(("omission-span-not-found", mid, o.get("span", "")[:80]))
    out.append(("spans", not bad_spans, bad_spans or None))
    return out


def coverage(record, msgs, ids, excluded=()):
    spans = {i: [] for i in ids}
    for p in record.get("passages", []):
        for f in p.get("from", []):
            spans.setdefault(f.get("message"), []).append(f.get("span", ""))
    for o in record.get("omissions", []):
        spans.setdefault(o.get("message"), []).append(o.get("span", ""))
    gaps = {}
    for i in ids:
        if i in excluded:
            continue
        rest = residue(msgs[i]["text"], spans.get(i, []))
        if rest:
            gaps[i] = rest[:120]
    return ("coverage", not gaps, gaps or None)


# ---------------------------------------------------------------- captured
def check_captured(source, edition_text, record):
    data, msgs = load(source)
    human, op_perf = classify(source)
    close = TURNS[source]["authoredClose"]
    results = check_passages(record, edition_text, msgs)
    extent = record.get("extent") or {}
    excluded = [e.get("message") for e in extent.get("excluded", [])]
    order = [m["id"] for m in data["messages"]]
    problems = []
    if excluded:
        first = min(order.index(e) for e in excluded if e in order)
        tail = order[first:]
        omitted_op = {o.get("message") for o in record.get("omissions", []) if o.get("kind") == "operational"}
        missing = [i for i in tail if i not in excluded and i not in omitted_op]
        if missing:
            problems.append(("extent-not-contiguous-to-end", missing))
        if first <= order.index(close):
            problems.append(("extent-cuts-before-or-at-authored-close", order[first]))
    results.append(("extent", not problems, problems or None))
    results.append(coverage(record, msgs, order, excluded=set(excluded)))
    flagged = {f.get("message") for f in record.get("flags", [])}
    omitted = {o.get("message"): o for o in record.get("omissions", [])}
    ed = words(edition_text)
    hf = {}
    for mid, h in human.items():
        present = words(msgs[mid]["text"]) in ed
        if h["class"] == "dramatic":
            if present:
                status = "verbatim"
            elif mid in excluded and mid in flagged and h["position"] == "after-close":
                status = "excluded-by-declared-extent"
            elif mid in excluded:
                status = "FAIL-excluded-without-flag" if mid not in flagged else "FAIL-excluded-before-close"
            elif mid in omitted:
                status = "FAIL-dramatic-turn-omitted"
            else:
                status = "FAIL-missing-or-altered"
        else:
            if present:
                status = "verbatim"
            elif mid in omitted and omitted[mid].get("kind") == "operational":
                status = "omitted-as-operational"
            elif mid in excluded:
                status = "excluded-by-declared-extent"
            else:
                status = "FAIL-operational-turn-lost-or-altered"
        hf[mid] = {"class": h["class"], "position": h["position"], "status": status}
    results.append(("human-turns", not any(v["status"].startswith("FAIL") for v in hf.values()), hf))
    info = {"operationalPerformerMessages": sorted(op_perf),
            "operationalOmissionsDeclared": sorted(m for m, o in omitted.items() if o.get("kind") == "operational"),
            "extentDecision": extent.get("decision")}
    return results, info


# ---------------------------------------------------------------- live
def assemble_live(source, released_dir, out_dir):
    data, msgs = load(source)
    who = label(data)
    released_dir, out_dir = Path(released_dir), Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    blocks, layout = [], []
    for m in data["messages"]:
        if m["role"] == "Human":
            blocks.append(render_human(m["text"], who))
            layout.append({"message": m["id"], "role": "Human", "block": len(blocks) - 1})
            continue
        text = (released_dir / f"{m['id']}.md").read_text(encoding="utf-8").strip("\n")
        if text.strip():
            blocks.append(text)
            layout.append({"message": m["id"], "role": "Performer", "block": len(blocks) - 1})
        else:
            layout.append({"message": m["id"], "role": "Performer", "block": None, "omitted": True})
    (out_dir / "edition.md").write_text("\n\n".join(blocks) + "\n", encoding="utf-8", newline="\n")
    records = {m["id"]: json.loads((released_dir / f"{m['id']}.json").read_text(encoding="utf-8"))
               for m in data["messages"] if m["role"] == "Performer"}
    (out_dir / "edition-record.json").write_text(json.dumps(records, ensure_ascii=False, indent=2) + "\n",
                                                  encoding="utf-8", newline="\n")
    (out_dir / "assembly.json").write_text(json.dumps({"source": source, "layout": layout, "blocks": blocks},
                                                      ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


def check_live(source, assembled_dir):
    data, msgs = load(source)
    a = Path(assembled_dir)
    assembly = json.loads((a / "assembly.json").read_text(encoding="utf-8"))
    records = json.loads((a / "edition-record.json").read_text(encoding="utf-8"))
    edition = (a / "edition.md").read_text(encoding="utf-8")
    blocks = assembly["blocks"]
    results = [("assembly-matches-edition", "\n\n".join(blocks) + "\n" == edition, None)]
    order = [m["id"] for m in data["messages"]]
    laid = [entry["message"] for entry in assembly["layout"]]
    results.append(("source-order", laid == order, None if laid == order else laid))
    hf, per = {}, {}
    who = label(data)
    for entry in assembly["layout"]:
        mid = entry["message"]
        if entry["role"] == "Human":
            block = blocks[entry["block"]]
            exact = block == render_human(msgs[mid]["text"], who) and unrender_human(block).strip("\n") == msgs[mid]["text"].strip("\n")
            idx = order.index(mid)
            prev_p = next((order[j] for j in range(idx - 1, -1, -1) if msgs[order[j]]["role"] == "Performer"), None)
            next_p = next((order[j] for j in range(idx + 1, len(order)) if msgs[order[j]]["role"] == "Performer"), None)
            pos = {e["message"]: e.get("block") for e in assembly["layout"]}
            before_ok = prev_p is None or pos.get(prev_p) is None or pos[prev_p] < entry["block"]
            after_ok = next_p is None or pos.get(next_p) is None or pos[next_p] > entry["block"]
            hf[mid] = {"wording-exact": exact, "position-ok": before_ok and after_ok}
        else:
            rec = records.get(mid, {})
            text = "" if entry.get("block") is None else blocks[entry["block"]]
            checks = check_passages(rec, text, msgs, allowed={mid}) + [coverage(rec, msgs, [mid])]
            checks.append(("record-names-message", rec.get("message") == mid, None))
            checks.append(("no-extent-in-live", "extent" not in rec, None))
            per[mid] = {name: ok if detail is None else {"ok": ok, "detail": detail} for name, ok, detail in checks}
    results.append(("human-turns", all(v["wording-exact"] and v["position-ok"] for v in hf.values()), hf))
    bad = {k: v for k, v in per.items() if not all((x if isinstance(x, bool) else x["ok"]) for x in v.values())}
    results.append(("performer-records", not bad, per))
    return results, {}


# ---------------------------------------------------------------- output
def report(results, info):
    ok = all(r[1] for r in results)
    print(json.dumps({"ok": ok, "checks": {n: {"ok": o, "detail": d} for n, o, d in results}, "info": info},
                     ensure_ascii=False, indent=2))
    return 0 if ok else 1


def identity_captured(source):
    """Synthetic edition that keeps every message (Human turns set by the house rule). Used only by selftest."""
    data, _ = load(source)
    who = label(data)
    passages = []
    for m in data["messages"]:
        text = render_human(m["text"], who) if m["role"] == "Human" else m["text"].strip("\n")
        passages.append({"n": len(passages) + 1, "edition": text, "treatment": "kept",
                         "from": [{"message": m["id"], "span": m["text"].strip("\n")}]})
    rec = {"source": source, "target": "captured", "passages": passages,
           "extent": {"decision": "whole record", "excluded": []}, "omissions": [], "flags": []}
    return "\n\n".join(p["edition"] for p in passages) + "\n", rec


def selftest():
    failures = []

    def expect(name, cond):
        print(("PASS " if cond else "FAIL ") + name)
        if not cond:
            failures.append(name)

    for source in TURNS:
        data, msgs = load(source)
        human, _ = classify(source)
        expect(f"{source} human-turns.json lists every Human message",
               set(human) == {m["id"] for m in data["messages"] if m["role"] == "Human"})
        m_text = render_m(source)
        for mid, h in human.items():
            if h["class"] == "dramatic":
                expect(f"{source} M keeps dramatic {mid} verbatim", words(msgs[mid]["text"]) in words(m_text))
        ed, rec = identity_captured(source)
        expect(f"{source} identity captured passes", all(r[1] for r in check_captured(source, ed, rec)[0]))
        dramatic_after = [m for m, h in human.items() if h["class"] == "dramatic" and h["position"] == "after-close"]
        if dramatic_after:
            mid = dramatic_after[0]
            altered = ed.replace(msgs[mid]["text"].split()[1], "XXXX", 1)
            expect(f"{source} altered post-close Human {mid} fails",
                   not all(r[1] for r in check_captured(source, altered, dict(rec, passages=[
                       dict(p, edition=p["edition"].replace(msgs[mid]["text"].split()[1], "XXXX", 1)) for p in rec["passages"]]))[0]))
            # extent decision excluding from mid onward, with and without a flag
            order = [m["id"] for m in data["messages"]]
            tail = order[order.index(mid):]
            kept = [p for p in rec["passages"] if p["from"][0]["message"] not in tail]
            ed2 = "\n\n".join(p["edition"] for p in kept) + "\n"
            rec2 = dict(rec, passages=kept, extent={"decision": "ends at authored close",
                                                     "excluded": [{"message": t, "reason": "after close"} for t in tail]})
            expect(f"{source} extent excluding {mid} without flag fails", not all(r[1] for r in check_captured(source, ed2, rec2)[0]))
            rec3 = dict(rec2, flags=[{"message": mid, "span": msgs[mid]["text"], "concern": "dramatic Human turn excluded by extent", "treatment": "excluded"}])
            expect(f"{source} extent excluding {mid} with flag passes", all(r[1] for r in check_captured(source, ed2, rec3)[0]))
            omitted = dict(rec, passages=[p for p in rec["passages"] if p["from"][0]["message"] != mid],
                           omissions=[{"message": mid, "span": msgs[mid]["text"], "kind": "editorial", "reason": "x"}])
            ed4 = "\n\n".join(p["edition"] for p in omitted["passages"]) + "\n"
            expect(f"{source} dramatic {mid} listed as omission fails", not all(r[1] for r in check_captured(source, ed4, omitted)[0]))
        ops = [m for m, h in human.items() if h["class"] == "operational"]
        if ops:
            op_ids = ops + TURNS[source]["operationalPerformer"]
            kept = [p for p in rec["passages"] if p["from"][0]["message"] not in op_ids]
            ed5 = "\n\n".join(p["edition"] for p in kept) + "\n"
            rec5 = dict(rec, passages=kept, omissions=[{"message": i, "span": msgs[i]["text"], "kind": "operational", "reason": "session navigation"} for i in op_ids])
            expect(f"{source} operational omission passes", all(r[1] for r in check_captured(source, ed5, rec5)[0]))
            rec6 = dict(rec5, omissions=[o for o in rec5["omissions"] if o["message"] not in ops])
            expect(f"{source} undeclared operational loss fails", not all(r[1] for r in check_captured(source, ed5, rec6)[0]))
        # live: identity release, then a misplaced Human turn
        with tempfile.TemporaryDirectory() as tmp:
            rel, out = Path(tmp) / "released", Path(tmp) / "assembled"
            rel.mkdir()
            for m in data["messages"]:
                if m["role"] != "Performer":
                    continue
                (rel / f"{m['id']}.md").write_text(m["text"], encoding="utf-8")
                (rel / f"{m['id']}.json").write_text(json.dumps({"source": source, "target": "live", "message": m["id"],
                    "passages": [{"n": 1, "edition": m["text"].strip("\n"), "treatment": "kept",
                                  "from": [{"message": m["id"], "span": m["text"].strip("\n")}]}],
                    "omissions": [], "flags": []}), encoding="utf-8")
            assemble_live(source, rel, out)
            expect(f"{source} identity live passes", all(r[1] for r in check_live(source, out)[0]))
            a = json.loads((out / "assembly.json").read_text(encoding="utf-8"))
            hb = next(e["block"] for e in a["layout"] if e["role"] == "Human")
            blocks = a["blocks"]
            blocks[hb], blocks[hb + 1] = blocks[hb + 1], blocks[hb]
            (out / "assembly.json").write_text(json.dumps(a, ensure_ascii=False), encoding="utf-8")
            (out / "edition.md").write_text("\n\n".join(blocks) + "\n", encoding="utf-8", newline="\n")
            expect(f"{source} misplaced Human turn in live fails", not all(r[1] for r in check_live(source, out)[0]))
    print(f"{len(failures)} failures")
    return 1 if failures else 0


def main(argv):
    cmd = argv[1] if len(argv) > 1 else "selftest"
    if cmd == "render-m":
        Path(argv[3]).write_text(render_m(argv[2]), encoding="utf-8", newline="\n")
        return 0
    if cmd == "assemble-live":
        assemble_live(argv[2], argv[3], argv[4])
        return 0
    if cmd == "check-captured":
        rec = json.loads(Path(argv[4]).read_text(encoding="utf-8"))
        return report(*check_captured(argv[2], Path(argv[3]).read_text(encoding="utf-8"), rec))
    if cmd == "check-live":
        return report(*check_live(argv[2], argv[3]))
    if cmd == "selftest":
        return selftest()
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
