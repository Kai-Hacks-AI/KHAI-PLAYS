"""Freeze the Experiment VI corpus from the archived Performances.

Reads the archive read-only and writes, for each source, `source.json`
(exact message texts) and `source.md` (the neutral rendering issued to
Editors), then `manifest.json` with every digest. Run from this directory:

    python prepare.py

The archive is never modified. Re-running must reproduce identical bytes.
"""
import hashlib
import json
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[4]
ARCHIVE = "playmaking/opera/evaluation/hacks-experimental-evaluation"
FIXTURE_REVISION = "190ba7ef5f58f0fd916b44e8fcf951ea65c95dd9"

# Source id -> archived record, participant, play, issued Promptbook.
SOURCES = {
    "i-g": dict(kind="transcript", record=f"{ARCHIVE}/runs/experiment-i/ghost/01/transcript.md",
                human="actual", play="ferry", promptbook=f"{ARCHIVE}/runs/experiment-i/ghost/01/input.md",
                after_performance_heading="## After the Performance"),
    "ii-v2": dict(kind="transcript", record=f"{ARCHIVE}/runs/experiment-ii/voice/02/transcript.md",
                  human="simulated", play="ferry", promptbook=f"{ARCHIVE}/runs/experiment-ii/voice/02/input.md"),
    "ii-g2": dict(kind="transcript", record=f"{ARCHIVE}/runs/experiment-ii/ghost/02/transcript.md",
                  human="simulated", play="ferry", promptbook=f"{ARCHIVE}/runs/experiment-ii/ghost/02/input.md"),
    "iii-4.1": dict(kind="session-iii", record=f"{ARCHIVE}/runs/experiment-iii/p4-1/session.json",
                    human="simulated", play="ferry", promptbook=f"{ARCHIVE}/inputs/ferry/ghost-concise.md"),
    "iv-d2": dict(kind="session-iv", record=f"{ARCHIVE}/runs/experiment-iv/d2/session.json",
                  human="simulated", play="wedding", promptbook=f"{ARCHIVE}/runs/experiment-iv/d2/promptbook.md"),
    "iv-d3": dict(kind="session-iv", record=f"{ARCHIVE}/runs/experiment-iv/d3/session.json",
                  human="simulated", play="wedding", promptbook=f"{ARCHIVE}/runs/experiment-iv/d3/promptbook.md"),
}

META = re.compile(r"^(Performer|Human|Delivered through the approved cross-thread send) · `([^`]+)`(?: · (\S+))?\s*$")
ARCHIVAL_CUTS = ("### Continuation status", "## Continuation after approval", "## After the Performance")


def git_blob(path):
    return subprocess.check_output(["git", "hash-object", str(REPO / path)], text=True).strip()


def sha256(data):
    return hashlib.sha256(data).hexdigest()


def issued_promptbook(spec):
    """The Promptbook exactly as the Performer received it as its opening message."""
    if spec["kind"] == "transcript":
        # Read the committed blob, not the working tree: a checkout may convert line endings.
        return subprocess.check_output(["git", "-C", str(REPO), "cat-file", "blob", git_blob(spec["promptbook"])])
    d = json.loads((REPO / spec["record"]).read_text(encoding="utf-8"))
    turns = d["sessions"]["performer"] if spec["kind"] == "session-iii" else d["records"]["performer"]["archive"]
    return turns[0]["input"].encode("utf-8")


def from_transcript(spec):
    lines = (REPO / spec["record"]).read_text(encoding="utf-8").splitlines()
    metas = [i for i, l in enumerate(lines) if META.match(l)]
    after = None
    if spec.get("after_performance_heading"):
        after = lines.index(spec["after_performance_heading"])
    messages = []
    for n, i in enumerate(metas):
        who, stamp, phase = META.match(lines[i]).groups()
        end = metas[n + 1] - 2 if n + 1 < len(metas) else len(lines)  # stop before the next heading
        body = lines[i + 1:end]
        for cut in ARCHIVAL_CUTS:  # drop archival apparatus inside the span
            if cut in body:
                body = body[:body.index(cut)]
        text = "\n".join(body).strip("\n")
        role = "Human" if who != "Performer" else "Performer"
        if role == "Performer":
            if phase is None:  # the archive labels commentary explicitly; an unlabelled reply is the answer
                phase, phase_basis = "final_answer", "unlabelled in the archive"
            else:
                phase, phase_basis = phase.lower(), "labelled in the archive"
        else:
            phase, phase_basis = None, None
        msg = dict(role=role, phase=phase, text=text, archive_lines=[i + 2, end])
        if role == "Performer":
            msg["phase_basis"] = phase_basis
        if after is not None and i > after:
            msg["archive_section"] = "After the Performance"
        messages.append(msg)
    return messages


def from_session_iii(spec):
    d = json.loads((REPO / spec["record"]).read_text(encoding="utf-8"))
    messages = []
    for k, turn in enumerate(d["sessions"]["performer"]):
        if k > 0:
            messages.append(dict(role="Human", phase=None, text=turn["input"], record_label=turn["label"]))
        for o in turn["output"]:
            messages.append(dict(role="Performer", phase=o["phase"], text=o["text"], record_label=turn["label"]))
    return messages


def from_session_iv(spec):
    d = json.loads((REPO / spec["record"]).read_text(encoding="utf-8"))
    messages = []
    for k, turn in enumerate(d["records"]["performer"]["archive"]):
        if k > 0:
            messages.append(dict(role="Human", phase=None, text=turn["input"], record_label=turn["label"]))
        for o in turn["output"]:
            messages.append(dict(role="Performer", phase=o["phase"], text=o["text"], record_label=turn["label"]))
    return messages


EXTRACT = {"transcript": from_transcript, "session-iii": from_session_iii, "session-iv": from_session_iv}


def render(source_id, spec, messages):
    who = {"actual": "Human (actual participant)", "simulated": "Human (simulated participant)"}[spec["human"]]
    out = [f"# Raw Performance · {source_id}", "",
           "Every visible message of the Performance, in order and verbatim. Each message begins with a",
           "delimiter line giving its identifier, speaker and, for the Performer, the runtime phase.",
           "Cite messages by identifier and quote spans exactly in the edition record.", ""]
    for m in messages:
        label = "Performer · " + m["phase"] if m["role"] == "Performer" else who
        out += [f"----- {m['id']} · {label} -----", "", m["text"], ""]
    return "\n".join(out).rstrip("\n") + "\n"


def main():
    manifest = dict(fixtureRevision=FIXTURE_REVISION, sources={})
    fixtures = json.loads((REPO / ARCHIVE / "fixtures.json").read_text(encoding="utf-8"))
    for source_id, spec in SOURCES.items():
        messages = EXTRACT[spec["kind"]](spec)
        for n, m in enumerate(messages, 1):
            m["id"] = f"m{n:02d}"
        ordered = [{k: m[k] for k in ["id", "role", "phase", "text"] + [x for x in m if x not in ("id", "role", "phase", "text")]}
                   for m in messages]
        folder = HERE / source_id
        folder.mkdir(exist_ok=True)
        payload = dict(source=source_id, human=spec["human"], derivedFrom=spec["record"],
                       derivedFromBlob=git_blob(spec["record"]), extraction=spec["kind"], messages=ordered)
        jbytes = (json.dumps(payload, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
        mbytes = render(source_id, spec, ordered).encode("utf-8")
        (folder / "source.json").write_bytes(jbytes)
        (folder / "source.md").write_bytes(mbytes)
        pbytes = issued_promptbook(spec)
        (folder / "promptbook.md").write_bytes(pbytes)
        play = fixtures[spec["play"]]
        manifest["sources"][source_id] = dict(
            human=spec["human"], record=spec["record"], recordBlob=git_blob(spec["record"]),
            extraction=spec["kind"], messages=len(ordered),
            sourceJsonSha256=sha256(jbytes), sourceMdSha256=sha256(mbytes),
            promptbookIssued=f"{source_id}/promptbook.md", promptbookSha256=sha256(pbytes),
            promptbookReference=spec["promptbook"], promptbookReferenceBlob=git_blob(spec["promptbook"]),
            play=play["entry"], authoredMaterial=[dict(path=f["path"], gitBlob=f["gitBlob"]) for f in play["files"]])
    (HERE / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
