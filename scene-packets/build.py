#!/usr/bin/env python3
"""Builds the 44 packets of the twelve test scenes.

  python3 build.py --out <new folder> [--patterns <repo with the cast Patterns>]

Writes <out>/p-NN/{director,performer-a,performer-b,opening.txt}, seat.txt and SHA256SUMS. The key that
says which packet is which version goes to KEY.tsv beside <out>. It is for the operator only.
"""
import argparse, hashlib, os, re, shutil, sys
from pathlib import Path
import scenes as T

HERE = Path(__file__).resolve().parent
A = argparse.ArgumentParser()
A.add_argument("--patterns", default=HERE / "patterns-draft", type=Path)
A.add_argument("--out", required=True, type=Path)
arg = A.parse_args()
if arg.out.exists():
    sys.exit(f"{arg.out} exists already. Give a new folder.")

def write(path, text):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes((text.rstrip("\n") + "\n").encode("utf-8"))

def once(text, old, new):
    if text.count(old) != 1:
        sys.exit(f"{old!r} stands {text.count(old)} times")
    return text.replace(old, new)

def uses_of(text):
    """Paths under `uses:` in the front matter, required and optional."""
    head = text.split("\n---\n", 1)[0]
    out, on = [], False
    for line in head.split("\n"):
        if re.match(r"\S", line):
            on = line.startswith("uses:")
        elif on and (m := re.match(r"\s*- (\S+)$", line)):
            out.append(m.group(1).split("#")[0])
    return out

def copy_patterns(seat, start):
    """The linked files and what they use in turn. Never play.md or a Sourcebook."""
    todo, seen = list(start), set()
    while todo:
        rel = todo.pop()
        if rel in seen:
            continue
        seen.add(rel)
        if rel.endswith(("play.md", "sourcebook.md")):
            sys.exit(f"{rel} must not reach a performer")
        data = (arg.patterns / rel).read_bytes().replace(b"\r\n", b"\n")
        (seat / rel).parent.mkdir(parents=True, exist_ok=True)
        (seat / rel).write_bytes(data)
        todo += uses_of(data.decode("utf-8"))

def full(short):
    return f"patterns/{short}.md"

def persona(p, uses=(), projection=None, shadow=None):
    fm = ["---", f"title: {p['name']}", "type: persona", f"language: {p['lang']}"]
    if uses:
        fm += ["uses:", "  required:"] + [f"    - {full(u)}" for u in uses]
    if shadow:
        fm += ["sections:", "  Shadow: de"]
    body = {"Taxonomy": p["taxonomy"], "Owner": T.OWNER[p["lang"]], "Projection": projection or p["projection"],
            "Action": p["action"], "Shadow": shadow or p["shadow"], "Tell": p["tell"]}
    return "\n".join(fm + ["---"]) + "".join(f"\n\n## {h}\n\n{body[h]}" for h in T.HEAD) + "\n"

def linked(text, links):
    for context, words, target in links:
        text = once(text, context, once(context, words, f"[{words}]({full(target)})"))
    return text

def versions(sid, s):
    """(version, persona text of the tested seat, used files) for one of Scene Shop's scenes."""
    p = s[s["tested"]]
    if sid.startswith("E-"):
        base, links = p["projection"], s["links"]
        used = [t for _, _, t in links] + s.get("unlinked", [])
        used = list(dict.fromkeys(used))
        words, target = s["first_link"]
        first, tongue = s["first"], linked(s["first"], [(words, words, target)])
        shadow = s.get("shadow_de")
        yield "L0", persona(p), []
        yield "L1", persona(p, projection=f"{base} {s['ability']}", shadow=shadow), []
        yield "L2", persona(p, used, f"{base} {linked(s['ability'], links)}", shadow), used
        yield "T1", persona(p, projection=f"{base} {first}"), []
        yield "T2", persona(p, [target], f"{base} {tongue}"), [target]
        yield "C", persona(p, used + [target], f"{base} {linked(s['ability'], links)} {tongue}", shadow), used + [target]
    elif sid.startswith("W-"):
        for i, w in enumerate(s["widths"]):
            u = [f"language/process/{s['channel']}/{w}"]
            yield w + ("-repeat" if w in s["widths"][:i] else ""), persona(p, u), u
    else:
        yield "one", persona(p, T.RIKKE_USES), T.RIKKE_USES

packets = {}
for sid, s in T.S.items():
    lang, tested, other = s["lang"], s["tested"], "b" if s["tested"] == "a" else "a"
    line = T.LANGUAGE_D[lang] if sid.startswith("D-") else T.LANGUAGE[lang]
    book = T.PROMPTBOOK[lang].format(language=line)
    director = T.DIRECTOR.format(a=s["a"]["name"], b=s["b"]["name"], events=s["events"], end=T.END[s["end"]])
    for version, text, used in versions(sid, s):
        def make(root, s=s, text=text, used=used, tested=tested, other=other, book=book, director=director):
            write(root / "opening.txt", s["opening"])
            write(root / "director/card.md", director)
            for x in "ab":
                seat = root / f"performer-{x}"
                write(seat / "card.md", s[f"card_{x}"])
                write(seat / "promptbook.md", book)
                write(seat / "persona.md", text if x == tested else persona(s[other]))
            copy_patterns(root / f"performer-{tested}", [full(u) for u in used])
        packets[f"{sid}/{version}"] = make

# Cultures, item 142: the texts lie ready in cultures-packets/runs/, one folder per seat.
SEATS = {"c1-with": ("ines", "tam"), "c1-without": ("ines", "tam"), "c2-one": ("orla", "pell"), "c2-two": ("orla", "pell")}
CULTURES = HERE / "cultures"
for run, names in SEATS.items():
    def make(root, run=run, names=names):
        card = (CULTURES / run / "director/card.md").read_text("utf-8")
        write(root / "director/card.md", card)
        write(root / "opening.txt", (CULTURES / run / "opening.txt").read_text("utf-8"))
        for x, name in zip("ab", names):
            seat, need = root / f"performer-{x}", set()
            for f in sorted((CULTURES / run / name).iterdir()):
                t = f.read_text("utf-8")
                need |= {u for u in uses_of(t) if u.startswith("patterns/")}
                write(seat / ("persona.md" if f.name.startswith("persona-") else f.name), t)
            copy_patterns(seat, need)
    packets[f"C/{run}"] = make

# Neutral codes in an order that says nothing. This is not the order of the runs, which the operator draws.
order = sorted(packets, key=lambda k: hashlib.sha256(f"scene packets 1:{k}".encode()).hexdigest())
key = ["packet\tscene\tversion\ttested seat"]
arg.out.mkdir(parents=True)
for n, k in enumerate(order, 1):
    packets[k](arg.out / f"p-{n:02d}")
    sid, version = k.split("/")
    seat = "performer-" + T.S[sid]["tested"] if sid in T.S else "both"
    key.append(f"p-{n:02d}\t{sid}\t{version}\t{seat}")
shutil.copyfile(HERE / "seat.txt", arg.out / "seat.txt")
files = sorted(p.relative_to(arg.out).as_posix() for p in arg.out.rglob("*") if p.is_file())
write(arg.out / "SHA256SUMS", "\n".join(f"{hashlib.sha256((arg.out / f).read_bytes()).hexdigest()}  {f}" for f in files))
write(arg.out.parent / "KEY.tsv", "\n".join(key))
print(f"{len(order)} packets, {len(files)} files, SHA256SUMS {hashlib.sha256((arg.out / 'SHA256SUMS').read_bytes()).hexdigest()}")
