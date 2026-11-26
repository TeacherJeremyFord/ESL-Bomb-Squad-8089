#!/usr/bin/env python3
"""Check every module's manual data: its intro, and its appendix data (vocab + uses).

For each module (the 16 built into web/index.html and every web/modules/*.jsx registration):
  - it has a `vocab` list (a new module must bring its words);
  - every plain word is on the 260-word list (web/vocab-260.js); any other word must be ["word", "中文"];
  - every word is really USED by that module: it appears (whole word, any case) in the module's own code or
    manual text. The vocab list itself is left out of the search, so a word can't find itself.
  - `uses` only names known bomb parts;
  - it has an `intro` (the bilingual box at the top of its manual section).

Vocab lists are written as JSON-style arrays (double quotes) so this script can read them:
  built-in:  { id:"colorWires", ..., vocab:["red", ["wire","電線"]], uses:["serial"] }  (in MODULES_LIST)
  module:    const VOCAB = ["red", ["wire","電線"]];  ...  { id: "x", ..., vocab: VOCAB, uses: ["serial"] }

Usage: python3 tools/check_vocab.py      (exit 1 on any problem)
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
PARTS = {"serial", "batteries", "sticker", "color", "number"}
DICT = json.loads(re.search(r"window\.VOCAB_260 = (\{.*\});", (WEB / "vocab-260.js").read_text(encoding="utf-8")).group(1))

BUILTIN = {  # module id -> (code block header in index.html, manual section id)
    "colorWires": ("COLOR WIRES", "wires"), "userName": ("USER NAME", "user"), "monsterLab": ("MONSTER LAB", "monster"),
    "guessWho": ("GUESS WHO", "guess"), "vendingMachine": ("VENDING MACHINE", "vending"), "symbolKeypad": ("SYMBOL KEYPAD", "symbol"),
    "numberKeypad": ("NUMBER KEYPAD", "keypad"), "bigButton": ("BIG BUTTON", "bigbtn"), "sliders": ("SLIDERS", "sliders"),
    "crackTheCode": ("CRACK THE CODE", "crack"), "wordButtons": ("WORD BUTTONS", "word"), "memory": ("MEMORY", "mem"),
    "symbolPanel": ("SYMBOL PANEL", "sympanel"), "colorSwitchboard": ("COLOR SWITCHBOARD", "switch"),
    "worldClock": ("WORLD CLOCK", "world"), "combinationLock": ("COMBINATION LOCK", "combo"),
}


def array_at(text, i):
    """The JSON array starting at text[i] == '[' -> (list, end index)."""
    depth, j, in_str = 0, i, False
    while True:
        ch = text[j]
        if in_str:
            if ch == "\\": j += 1
            elif ch == '"': in_str = False
        elif ch == '"': in_str = True
        elif ch == "[": depth += 1
        elif ch == "]":
            depth -= 1
            if depth == 0: return json.loads(text[i:j + 1]), j + 1
        j += 1


def strip_arrays(text, pattern):
    """Remove every array that follows `pattern` (so the search doesn't see the vocab lists)."""
    out, pos = [], 0
    for m in re.finditer(pattern, text):
        if m.start() < pos: continue
        _, end = array_at(text, m.end() - 1)
        out.append(text[pos:m.end() - 1]); pos = end
    out.append(text[pos:])
    return "".join(out)


ALIASES = {}  # canonical word -> its aliases on the 260 list ("do one's homework" -> "do my homework", …)
for k, (w, _) in DICT.items(): ALIASES.setdefault(w.lower(), set()).add(k)
# a module that builds its screen from another file's data also searches that file
DEPENDS = {"m19-meet-up.jsx": ["m16-busy-week.jsx"], "m22-week-order.jsx": ["m15-day-order.jsx"]}


def found(form, source):
    """A word in any simple form: want/wants/wanted/wanting, battery/batteries."""
    stem = re.escape(form)
    forms = stem + r"(?:s|es|ed|ing)?" + (("|" + re.escape(form[:-1]) + "ies") if form.endswith("y") else "")
    return re.search(r"(?<![A-Za-z])(?:" + forms + r")(?![A-Za-z])", source, re.I) is not None


def used(word, source):
    """Used if any form is in the source: a/an -> a or an; an alias of a 260 word; or, for a phrase built
    from parts at runtime ("I am" from "I" + "am"), every one of its words."""
    forms = {p.strip() for p in word.split("/")} | ALIASES.get(word.lower(), set())
    if any(found(f, source) for f in forms): return True
    parts = word.split()
    return len(parts) > 1 and all(found(p, source) for p in parts)


def check(mid, vocab, uses, source, problems, intro=True):
    if not intro: problems.append(f"{mid}: no intro")
    if vocab is None:
        problems.append(f"{mid}: no vocab list"); return 0
    if not vocab: problems.append(f"{mid}: empty vocab list")
    for w in vocab:
        en = w[0] if isinstance(w, list) else w
        if not isinstance(w, list) and en.lower() not in DICT:
            problems.append(f'{mid}: "{en}" is not on the 260 list: write it as ["{en}", "中文"]')
        if not used(en, source):
            problems.append(f'{mid}: "{en}" is not used by the module')
    for u in uses or []:
        if u not in PARTS: problems.append(f'{mid}: unknown use "{u}"')
    return len(vocab)


def main():
    problems, total, seen = [], 0, set()
    index = (WEB / "index.html").read_text(encoding="utf-8")
    # built-in modules: data in MODULES_LIST, source = the code block + the manual section
    for mid, (header, sec) in BUILTIN.items():
        line = re.search(r'\{ id:"%s",[^\n]*' % mid, index).group(0)
        vm, um = re.search(r"vocab:\[", line), re.search(r"uses:\[", line)
        vocab = array_at(line, vm.end() - 1)[0] if vm else None
        uses = array_at(line, um.end() - 1)[0] if um else []
        code = re.search(r"/\* %s \*/(.*?)(?=\n/\* (?:[A-Z][A-Z ]+ \*/|=====))" % re.escape(header), index, re.S).group(1)
        manual = re.search(r'<S id="%s".*?</S>' % sec, index, re.S).group(0)
        entry = re.search(r'\{ id:"%s",.*?(?=\n  \{ id:"|\n\])' % mid, index, re.S).group(0)
        total += check(mid, vocab, uses, code + manual, problems, "intro:{" in entry); seen.add(mid)
    # module files
    for f in sorted((WEB / "modules").glob("m*.jsx")):
        text = f.read_text(encoding="utf-8")
        consts = {m.group(1): array_at(text, m.end() - 1)[0] for m in re.finditer(r"const (VOCAB\w*) = \[", text)}
        source = strip_arrays(text, r"const VOCAB\w* = \[") + "".join(
            strip_arrays((WEB / "modules" / d).read_text(encoding="utf-8"), r"const VOCAB\w* = \[") for d in DEPENDS.get(f.name, []))
        # a registration: { id: "x", name: "…", type: … } or make({ id: "x", name: "…", title: … }), up to its first "}"
        for m in re.finditer(r'\{\s*id: "(\w+)", name: "[^"]*", (?:type|title):[^}]*\}', text):
            mid, reg = m.group(1), m.group(0)
            if mid in seen: continue
            vm = re.search(r"vocab: (VOCAB\w*)", reg)
            um = re.search(r"uses: \[", reg)
            uses = array_at(reg, um.end() - 1)[0] if um else []
            total += check(mid, consts.get(vm.group(1)) if vm else None, uses, source, problems,
                           re.search(r"intro: INTRO\w*", reg) is not None); seen.add(mid)
    for p in problems: print("  " + p)
    print(f"{len(seen)} modules, {total} words, {len(problems)} problems")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
