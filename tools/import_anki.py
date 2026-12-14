"""Import basic plain-text Anki notes into the Git-managed card catalog."""
import argparse
import csv
import hashlib
import json
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("tsv", type=Path)
parser.add_argument("course", help="Course number, e.g. 101")
parser.add_argument("unit")
parser.add_argument("deck")
parser.add_argument("--output", type=Path, default=Path(__file__).resolve().parents[1]/"data/flashcards.json")
args = parser.parse_args()
cards = json.loads(args.output.read_text(encoding="utf-8")) if args.output.exists() else []
existing = {card["id"]: card for card in cards}
seen = set()
with args.tsv.open(encoding="utf-8-sig", newline="") as source:
    for row in csv.reader(source, delimiter="\t"):
        if not row or row[0].startswith("#"):
            continue
        if len(row) != 2 or not all(field.strip() for field in row):
            parser.error("Expected exactly two plain-text fields per note. Disable extra fields in Anki.")
        front, back = map(str.strip, row)
        if any(mark in front+back for mark in ("{{c", "[sound:", "<img", "<br")):
            parser.error("Use basic plain-text cards only. Review media and cloze notes separately.")
        key = json.dumps([args.course,args.unit,args.deck,front]).encode()
        uid = "anki-" + hashlib.sha256(key).hexdigest()[:24]
        if uid in seen:
            parser.error("Duplicate front in this deck. Give each note a distinct prompt.")
        seen.add(uid)
        existing[uid] = dict(id=uid, course="RAD "+args.course, unit=args.unit,
                             deck=args.deck, front=front, back=back)
args.output.write_text(json.dumps(list(existing.values()), indent=2, ensure_ascii=False)+"\n", encoding="utf-8")
print(f"Imported or updated {len(seen)} cards")
