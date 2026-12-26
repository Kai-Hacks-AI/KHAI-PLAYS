#!/usr/bin/env python3
"""Compares two versions of the Tongues and Language files before the packets of #438 are built again. No model is called.

    python3 compare.py --old <folder with patterns/> --new <folder with patterns/> --packets <packets folder> --out <new sheet.md>

The sheet names the packets behind each changed file and leaves the judgement to a person. For the operator and the two teams only.
"""
import argparse
import csv
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent
WORD = re.compile(r"[^\W_]+")


def split(path):
    text = path.read_text("utf-8").replace("\r\n", "\n")
    found = re.match(r"---\n(.*?)\n---\n(.*)", text, re.S)
    if not found:
        sys.exit(f"{path} has no front matter")
    front, body = found.groups()
    voice = re.search(r"^voice:\s*(.+)$", front, re.M)
    chapters = {title.strip(): part.strip() for title, part in re.findall(r"^## ([^\n]+)\n(.*?)(?=^## |\Z)", body, re.M | re.S)}
    rest = re.sub(r"^voice:.*\n?", "", front + "\n", flags=re.M).strip()
    return {"voice": voice.group(1).strip("\"'") if voice else None, "front": rest, "chapters": chapters}


def shared_runs(files, size):
    """Runs of words that stand in more than one file. The chapter Owner is left out, because it says the same everywhere."""
    seen = {}
    for name, data in files.items():
        for title, text in data["chapters"].items():
            if title == "Owner":
                continue
            words = [w.lower() for w in WORD.findall(re.sub(r"\]\([^)]*\)", "]", text))]
            for i in range(len(words) - size + 1):
                seen.setdefault(" ".join(words[i:i + size]), set()).add(name)
    return {run: names for run, names in seen.items() if len(names) > 1}


def main():
    parser = argparse.ArgumentParser()
    for name in ("old", "new", "packets", "out"):
        parser.add_argument(f"--{name}", required=True, type=pathlib.Path)
    args = parser.parse_args()
    if args.out.exists():
        sys.exit(f"{args.out} exists already")
    with open(HERE / "must-hold.tsv", encoding="utf-8", newline="") as source:
        rows = list(csv.DictReader(source, delimiter="\t"))
    names = [row["file"] for row in rows]
    old, new = ({name: split(root / "patterns" / name) for name in names} for root in (args.old, args.new))
    known = {path.relative_to(args.new / "patterns").as_posix() for unit in ("tongues", "language") for path in (args.new / "patterns" / unit).rglob("*.md")
             if path.name not in ("play.md", "sourcebook.md") and not {"rehearsals", "commissions"} & set(path.parts)}
    if known != set(names):
        sys.exit(f"The files differ from must-hold.tsv: {sorted(known ^ set(names))}")

    changed = [name for name in names if old[name] != new[name]]
    lines = ["# New texts against the questions of the tests", "", "*For the operator and the two teams. No performer and no reader sees this sheet.*", "",
             f"{len(changed)} of {len(names)} files changed.", ""]
    notes = []
    notes += [f"no `voice` line: {name}" for name in names if not new[name]["voice"]]
    voices = {}
    for name in names:
        if new[name]["voice"]:
            voices.setdefault(new[name]["voice"].lower(), []).append(name)
    notes += [f"same `voice` in {', '.join(group)}" for group in voices.values() if len(group) > 1]
    notes += [f"front matter changed beyond `voice`: {name}" for name in names if old[name]["front"] != new[name]["front"]]
    notes += [f"other chapters than before: {name}" for name in names if list(old[name]["chapters"]) != list(new[name]["chapters"])]
    repeated = shared_runs(new, 7)
    by_files = {}
    for run, where in repeated.items():
        by_files.setdefault(tuple(sorted(where)), []).append(run)
    lines += ["## What a program can see", ""] + ([f"- {note}" for note in notes] or ["Nothing to report."]) + [""]
    lines += [f"Seven or more words in a row stand in more than one file in {len(by_files)} groups of files, before {len({tuple(sorted(w)) for w in shared_runs(old, 7).values()})}.", ""]
    for where, runs in sorted(by_files.items(), key=lambda item: -len(item[0]))[:8]:
        lines.append(f"- {len(where)} files, for example *{runs[0]}*: {', '.join(where)}")
    lines += ["", "## File by file", "", "For each file: can a performer still find out what stands under *must hold*, without having to guess? Quote the line. If not, the file goes back before the freeze.", ""]
    for row in rows:
        name = row["file"]
        packets = sorted({path.relative_to(args.packets).parts[0] for path in args.packets.glob(f"p-*/*/patterns/{name}")})
        lines += [f"### {name}", "", f"- **Must hold:** {row['what a performer must still be able to find out']}", f"- **Test:** {row['test that depends on it']}",
                  f"- **Packets:** {', '.join(packets) or 'none'}", f"- **Voice:** {new[name]['voice'] or 'none'}", ""]
        if name not in changed:
            lines += ["Unchanged.", ""]
            continue
        for title in dict.fromkeys([*old[name]["chapters"], *new[name]["chapters"]]):
            before, after = old[name]["chapters"].get(title, "(missing)"), new[name]["chapters"].get(title, "(missing)")
            if before != after:
                lines += [f"**{title}**, before:", "", *[f"> {line}" for line in before.splitlines()], "", "now:", "", *[f"> {line}" for line in after.splitlines()], ""]
        lines += ["Holds: yes / no ______  Line: ______", ""]
    args.out.write_text("\n".join(lines), "utf-8", newline="\n")
    print(f"{len(changed)} of {len(names)} files changed, {len(notes)} notes, {len(by_files)} groups of files share seven words or more")


if __name__ == "__main__":
    main()
