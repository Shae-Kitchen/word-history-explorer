#!/usr/bin/env python3
"""
Build the static data files for Word History Explorer from Wiktextract data.

Input:  Wiktextract JSONL (one JSON object per line), either the full
        raw dump from kaikki.org (all languages, ~2.9 GB gzipped) or any
        smaller sample in the same format. Gzipped (.gz) files are read
        directly, so the dump never needs to be uncompressed on disk.

        https://kaikki.org/dictionary/raw-wiktextract-data.jsonl.gz

Output: <out>/index.json          every covered word (for search + suggestions)
        <out>/words/<prefix>.json  word histories, sharded by first two letters
        <out>/meta.json            build date, counts, source and license info

The content comes from Wiktionary (CC BY-SA 4.0). The output files are a
modified version of that content and must be shared under the same license.

Only the Python standard library is used.
"""

from __future__ import annotations

import argparse
import gzip
import io
import json
import re
import sys
import time
from collections import defaultdict
from datetime import date
from pathlib import Path

# ---------------------------------------------------------------------------
# What counts as an "English word" for this site
# ---------------------------------------------------------------------------

WORD_RE = re.compile(r"^[a-z]+(?:[-'][a-z]+)*$")  # lowercase single words, e.g. "salad", "mother-in-law"

SKIP_POS = {
    "name", "character", "symbol", "punct", "prefix", "suffix", "infix",
    "interfix", "circumfix", "affix", "abbrev", "contraction", "phrase",
    "proverb", "prep_phrase", "romanization", "num",
}

# Sense tags that mean "slang / not yet in scope". An entry is skipped only
# when *every* sense carries one of these, so "nice" (which has slangy
# senses) stays in.
SLANG_TAGS = {"slang", "internet", "vulgar", "derogatory", "offensive", "ethnic", "colloquial"}

# ---------------------------------------------------------------------------
# Wiktionary etymology templates
# ---------------------------------------------------------------------------

# Templates that describe an ancestor of the word: args 1=target language,
# 2=source language, 3=term, 4=alternate display, 5 or t/gloss=gloss.
RELATIONS = {
    "inh": "inherited", "inh+": "inherited", "inh-lite": "inherited",
    "bor": "borrowed", "bor+": "borrowed", "lbor": "learned borrowing",
    "lbor+": "learned borrowing", "slbor": "semi-learned borrowing",
    "ubor": "unadapted borrowing", "obor": "orthographic borrowing",
    "der": "derived", "der+": "derived", "der-lite": "derived",
    "calque": "calque", "cal": "calque", "clq": "calque", "cal+": "calque",
    "pcal": "partial calque", "semantic loan": "semantic loan", "sl": "semantic loan",
    "translit": "transliteration",
}

COGNATE_TEMPLATES = {"cog", "cognate", "cog-lite"}
NONCOGNATE_TEMPLATES = {"ncog", "noncog", "noncognate", "nc"}
DOUBLET_TEMPLATES = {"doublet", "dbt", "doublet+"}
PARTS_TEMPLATES = {"af", "affix", "compound", "com", "com+", "suffix", "suf",
                   "prefix", "pre", "confix", "con", "blend", "surf"}
UNKNOWN_TEMPLATES = {"unk", "unknown"}
UNCERTAIN_TEMPLATES = {"unc", "uncertain"}
STOP_TEMPLATES = {"col-top", "top2", "col", "col2", "col3", "col4"}  # start of a cognates list

UNCERTAIN_TEXT = re.compile(
    r"\b(of (?:uncertain|unknown|obscure|disputed|unclear) (?:origin|etymology)|"
    r"origin (?:is )?(?:uncertain|unknown|obscure|disputed|unclear)|"
    r"etymology (?:is )?(?:uncertain|unknown|obscure|disputed|unclear)|"
    r"uncertain|unknown origin|disputed|obscure origin)\b",
    re.I,
)
HEDGE_TEXT = re.compile(r"\b(probably|possibly|perhaps|likely|may be|might be|theor(?:y|ies)|proposed)\b", re.I)

EXPANSION_PREFIX = re.compile(
    r"^(?:Inherited from|Borrowed from|Learned borrowing from|Semi-learned borrowing from|"
    r"Unadapted borrowing from|Orthographic borrowing from|Derived from|Calque of|"
    r"Partial calque of|Semantic loan from)\s+",
    re.I,
)
INLINE_MOD = re.compile(r"<[^>]*>")  # "seel<t:happiness>" -> "seel"


def clean_term(t: str) -> str:
    t = INLINE_MOD.sub("", t or "").strip()
    return "" if t in {"-", "?"} else t


def split_terms(t: str) -> list[str]:
    """'boy//boye' or 'nighte,night,nyght' -> ['boy', 'boye'] etc."""
    t = clean_term(t)
    if not t:
        return []
    parts = re.split(r"//|,(?!\s)|,\s+(?=\S)", t) if ("//" in t or "," in t) else [t]
    return [p.strip() for p in parts if p.strip()]


def lang_name_from_expansion(expansion: str, term: str) -> str | None:
    """'Old English wæter (“water”)' with term 'wæter' -> 'Old English'."""
    if not expansion:
        return None
    exp = EXPANSION_PREFIX.sub("", expansion.strip())
    if term and term in exp:
        name = exp.split(term, 1)[0].strip()
    else:
        name = re.split(r"\s*\(|\s*“", exp, maxsplit=1)[0].strip()
        if term:  # term not found (e.g. display form differs); drop last token
            bits = name.split()
            name = " ".join(bits[:-1]) if len(bits) > 1 else name
    name = name.strip(" ,;:")
    return name or None


def translit_from_expansion(expansion: str, term: str) -> str | None:
    """'Ottoman Turkish قهوه (kahve)' -> 'kahve'."""
    if not expansion or not term or term not in expansion:
        return None
    rest = expansion.split(term, 1)[1]
    m = re.match(r"\s*\(([^“”(),]+)[,)]", rest)
    if m and not m.group(1).strip().startswith(("literally", "“")):
        return m.group(1).strip()
    return None


def gloss_of(args: dict, gloss_pos: str) -> str | None:
    g = args.get("t") or args.get("gloss") or args.get(gloss_pos)
    g = clean_term(g) if g else None
    return g or None


# ---------------------------------------------------------------------------
# Etymology text cleanup
# ---------------------------------------------------------------------------

TREE_LINE = re.compile(r"(der|bor|inh|lbor|calq)\.$")


def clean_etymology_text(text: str) -> str:
    """Remove the 'Etymology tree' / 'PIE word' widgets that Wiktextract
    flattens into the text, and cut the long cognate lists (those are
    shown separately)."""
    if not text:
        return ""
    lines = text.split("\n")
    out: list[str] = []
    in_widget = False
    for line in lines:
        s = line.strip()
        if s in {"Etymology tree", "PIE word"}:
            in_widget = True
            continue
        if in_widget:
            # widget lines are short labels like "Proto-Germanic *watōr" or
            # "Italian salatader." with no sentence punctuation
            looks_like_sentence = len(s) > 70 or (s.endswith(".") and not TREE_LINE.search(s) and " " in s and len(s) > 40)
            if not looks_like_sentence and not re.match(r"^(From|Borrowed|Inherited|Learned|Derived|Unknown|Uncertain|Origin|Of |Possibly|Probably|Perhaps|Clipping|Short|Coined|Originally|Variant|Unadapted|The |A |An )", s):
                continue
            in_widget = False
        if s in {"Cognates", "Descendants"}:
            break
        if s.startswith("* "):
            continue
        out.append(s)
    cleaned = "\n".join(l for l in out if l).strip()
    return cleaned


# ---------------------------------------------------------------------------
# Parse one etymology into a story
# ---------------------------------------------------------------------------


def parse_etymology(templates: list[dict], text: str, lang_names: dict) -> dict:
    stages: list[dict] = []
    cognates: list[dict] = []
    doublets: list[str] = []
    parts: list[dict] = []
    certainty = "attested"
    proposed = False
    chain_closed = False  # after an "uncertain"/"noncognate"/doublet marker, later steps are side notes
    seen = set()

    for t in templates:
        name = t.get("name", "")
        args = {str(k): str(v) for k, v in (t.get("args") or {}).items()}
        exp = t.get("expansion") or ""

        if name in STOP_TEMPLATES:
            chain_closed = True
            continue
        if name in UNKNOWN_TEMPLATES or name in UNCERTAIN_TEMPLATES:
            if name in UNKNOWN_TEMPLATES:
                certainty = "unknown"
            elif certainty != "unknown":
                certainty = "uncertain"
            # "Uncertain, but probably from X…" (marker before any step): keep
            # going, but flag the following steps as proposed. A marker after
            # the attested steps ends the chain: what follows is speculation.
            if stages:
                chain_closed = True
            else:
                proposed = True
            continue
        if name in DOUBLET_TEMPLATES:
            for k in sorted((k for k in args if k.isdigit() and k != "1"), key=int):
                for w in split_terms(args[k]):
                    doublets.append(w)
            if stages:
                chain_closed = True
            continue
        if name in NONCOGNATE_TEMPLATES:
            chain_closed = True
            continue
        if name in COGNATE_TEMPLATES:
            lang = args.get("1", "")
            terms = split_terms(args.get("2", "") or args.get("3", ""))
            if lang and terms and lang != "en" and len(cognates) < 12:
                lname = lang_name_from_expansion(exp, clean_term(args.get("2", ""))) or lang_names.get(lang) or lang
                cognates.append({"lang": lang, "langName": lname, "term": terms[0],
                                 "gloss": gloss_of(args, "4")})
                lang_names.setdefault(lang, lname)
            continue
        if name in PARTS_TEMPLATES and not parts and args.get("1") == "en":
            for k in sorted((k for k in args if k.isdigit() and k != "1"), key=int):
                p = clean_term(args[k])
                if p:
                    parts.append({"term": p})
            continue
        if name in RELATIONS:
            if chain_closed:
                continue
            src = args.get("2", "")
            if not src or src == "en":
                continue
            terms = split_terms(args.get("3", "")) or split_terms(args.get("4", ""))
            term = terms[0] if terms else ""
            raw_term = clean_term(args.get("3", "")) or clean_term(args.get("4", ""))
            key = (src, term)
            if key in seen:
                continue
            seen.add(key)
            lname = lang_name_from_expansion(exp, raw_term.split(",")[0].split("//")[0] if raw_term else "")
            if lname:
                lang_names.setdefault(src, lname)
            stages.append({
                "lang": src,
                "langName": lname or lang_names.get(src) or src,
                "term": term,
                "alts": terms[1:4],
                "translit": translit_from_expansion(exp, raw_term.split(",")[0].split("//")[0]) if raw_term else None,
                "gloss": gloss_of(args, "5"),
                "rel": RELATIONS[name],
                "proposed": proposed or None,
            })

    # A plain "bor" template means English (or its direct ancestor) took the
    # word straight from that language, so it is the most recent step even
    # when Wiktionary lists it after an older source ("probably from Hokkien
    # X, via Malay Y"). Move it to the front when nothing was inherited first.
    DIRECT = {"borrowed", "learned borrowing", "semi-learned borrowing", "unadapted borrowing"}
    if stages and stages[0]["rel"] not in DIRECT and not any(s["rel"] == "inherited" for s in stages):
        for i, s in enumerate(stages):
            if s["rel"] in DIRECT:
                stages.insert(0, stages.pop(i))
                break

    if certainty == "attested" and text:
        head = text.split("\n", 1)[0]
        if UNCERTAIN_TEXT.search(head):
            certainty = "uncertain"
        elif HEDGE_TEXT.search(head):
            certainty = "hedged"

    # drop empty-keys for smaller files
    for s in stages:
        for k in [k for k, v in s.items() if v in (None, [], "")]:
            if k not in ("term",):
                del s[k]
    for c in cognates:
        if not c.get("gloss"):
            c.pop("gloss", None)

    return {"stages": stages, "cognates": cognates, "doublets": list(dict.fromkeys(doublets))[:8],
            "parts": parts[:4], "certainty": certainty}


# ---------------------------------------------------------------------------
# Main build
# ---------------------------------------------------------------------------



def open_input(path: str):
    if path == "-":
        return io.TextIOWrapper(sys.stdin.buffer, encoding="utf-8")
    if path.endswith(".gz"):
        return gzip.open(path, "rt", encoding="utf-8")
    return open(path, "r", encoding="utf-8")


def prefix_of(word: str, n: int = 2) -> str:
    p = (word + "_" * n)[:n]
    return "".join(c if "a" <= c <= "z" else "_" for c in p)


def is_slang_only(entry: dict) -> bool:
    senses = entry.get("senses") or []
    if not senses:
        return False
    return all(SLANG_TAGS & set(s.get("tags") or []) for s in senses)


def first_gloss(entry: dict) -> str | None:
    for s in entry.get("senses") or []:
        tags = set(s.get("tags") or [])
        if tags & SLANG_TAGS or "alt-of" in tags or "form-of" in tags:
            continue
        gl = s.get("glosses") or []
        if gl:
            g = gl[-1].strip()
            return g if len(g) <= 220 else g[:217].rsplit(" ", 1)[0] + "…"
    return None


def old_spellings(entry: dict) -> list[str]:
    out = []
    for f in entry.get("forms") or []:
        tags = set(f.get("tags") or [])
        if tags & {"obsolete", "archaic"} and "alternative" in tags:
            out.append(f.get("form", ""))
    return [o for o in out if o]


def build(args):
    t0 = time.time()
    lang_names: dict[str, str] = {}
    # word -> etymology key -> record
    words: dict[str, dict] = defaultdict(dict)
    n_lines = n_en = 0

    with open_input(args.input) as fh:
        for line in fh:
            n_lines += 1
            if n_lines % 500000 == 0:
                print(f"  …{n_lines:,} lines, {len(words):,} words kept ({time.time()-t0:.0f}s)", file=sys.stderr)
            # Cheap pre-filter before parsing JSON. Check the whole line: big
            # entries (common words with long translation lists) can put
            # "lang_code" far from the start.
            if '"lang_code": "en"' not in line and '"lang_code":"en"' not in line:
                continue
            try:
                e = json.loads(line)
            except json.JSONDecodeError:
                continue
            if e.get("lang_code") != "en" or "redirect" in e:
                continue
            n_en += 1
            w = e.get("word") or ""
            if not WORD_RE.match(w):
                continue
            if (e.get("pos") or "") in SKIP_POS:
                continue
            if is_slang_only(e):
                continue
            text = clean_etymology_text(e.get("etymology_text") or "")
            templates = e.get("etymology_templates") or []
            if not text and not templates:
                continue

            ety_key = e.get("etymology_number") or text[:200]
            rec = words[w].get(ety_key)
            if rec is None:
                parsed = parse_etymology(templates, text, lang_names)
                rec = {
                    "pos": [],
                    "gloss": None,
                    "text": text,
                    **parsed,
                    "oldSpellings": [],
                    "roots": [],
                }
                for tmpl in templates:
                    if tmpl.get("name") == "root":
                        a = tmpl.get("args") or {}
                        src = str(a.get("2", ""))
                        for k in sorted((k for k in a if str(k).isdigit() and int(k) >= 3), key=int):
                            r = clean_term(re.sub(r"\s*\(.*?\)", "", str(a[k])))
                            if r:
                                rec["roots"].append([src, r])
                words[w][ety_key] = rec
            pos = e.get("pos")
            if pos and pos not in rec["pos"]:
                rec["pos"].append(pos)
            if not rec["gloss"]:
                rec["gloss"] = first_gloss(e)
            for s in old_spellings(e):
                if s not in rec["oldSpellings"] and s != w and len(rec["oldSpellings"]) < 6:
                    rec["oldSpellings"].append(s)

    print(f"Read {n_lines:,} lines, {n_en:,} English entries", file=sys.stderr)

    # ---- drop entries too sparse to tell a story -------------------------
    final: dict[str, list[dict]] = {}
    for w, etys in words.items():
        keep = []
        for rec in etys.values():
            if not rec["gloss"]:
                continue
            if len(rec["stages"]) >= args.min_stages or len(rec["text"]) >= args.min_text:
                keep.append(rec)
        if keep:
            final[w] = keep[: args.max_etymologies]
    print(f"Kept {len(final):,} words with a usable history", file=sys.stderr)

    # ---- cousins: English words that share an ancestor --------------------
    # Index every non-English (lang, term) ancestor and every root. Words
    # sharing the *same* ancestral form are cousins. Very common ancestors
    # (e.g. a PIE root behind 400 words) are capped so lists stay meaningful.
    by_etymon: dict[tuple, set] = defaultdict(set)
    for w, etys in final.items():
        for rec in etys:
            for s in rec["stages"]:
                if s["term"] and s["lang"] not in ("enm", "ang"):
                    by_etymon[(s["lang"], s["term"].lstrip("*"))].add(w)
            for src, r in rec["roots"]:
                by_etymon[("root", src, r.lstrip("*"))].add(w)

    for w, etys in final.items():
        scores: dict[str, float] = defaultdict(float)
        via: dict[str, str] = {}
        for rec in etys:
            for d in rec["doublets"]:
                if d in final and d != w:
                    scores[d] += 10
                    via.setdefault(d, "doublet")
            # nearer ancestors weigh more than distant roots
            for depth, s in enumerate(rec["stages"]):
                if not s["term"] or s["lang"] in ("enm", "ang"):
                    continue
                group = by_etymon.get((s["lang"], s["term"].lstrip("*")), ())
                if 1 < len(group) <= 300:
                    for o in group:
                        if o != w:
                            scores[o] += 3.0 / (1 + depth * 0.3)
                            via.setdefault(o, f"{s['langName']} {s['term']}")
            for src, r in rec["roots"]:
                group = by_etymon.get(("root", src, r.lstrip("*")), ())
                if 1 < len(group) <= 300:
                    for o in group:
                        if o != w:
                            scores[o] += 1.0
                            via.setdefault(o, f"root {r}")
        ranked = sorted(scores, key=lambda o: (-scores[o], o))[: args.max_cousins]
        cousins = [{"word": o, "via": via[o]} for o in ranked]
        for rec in etys:
            rec.pop("roots", None)
        final[w] = {"etymologies": etys, "cousins": cousins}

    # ---- write ------------------------------------------------------------
    out = Path(args.out)
    (out / "words").mkdir(parents=True, exist_ok=True)
    for old in (out / "words").glob("*.json"):
        old.unlink()

    # Shard by the first two letters, splitting busy prefixes ("co", "re",
    # "un"…) into longer ones so no single file gets too big to load quickly.
    shards: dict[str, dict] = {}

    def place(ws: list[str], depth: int):
        groups: dict[str, list[str]] = defaultdict(list)
        for w in ws:
            groups[prefix_of(w, depth)].append(w)
        for p, members in groups.items():
            if len(members) > args.max_shard_words and depth < 6 and any(len(m) > depth for m in members):
                exact = [m for m in members if len(m) <= depth]
                longer = [m for m in members if len(m) > depth]
                if exact:
                    shards[p] = {m: final[m] for m in exact}
                place(longer, depth + 1)
            else:
                shards[p] = {m: final[m] for m in members}

    place(sorted(final), 2)
    for p, data in shards.items():
        with open(out / "words" / f"{p}.json", "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, separators=(",", ":"))

    with open(out / "index.json", "w", encoding="utf-8") as f:
        json.dump(sorted(final), f, ensure_ascii=False, separators=(",", ":"))

    used_langs = {}
    for v in final.values():
        for rec in v["etymologies"]:
            for s in rec["stages"]:
                used_langs[s["lang"]] = s["langName"]
    meta = {
        "built": date.today().isoformat(),
        "wordCount": len(final),
        "shardCount": len(shards),
        "shards": sorted(shards),
        "input": Path(args.input).name,
        "source": "English Wiktionary via Wiktextract (kaikki.org)",
        "license": "CC BY-SA 4.0",
        "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
        "languages": dict(sorted(used_langs.items())),
    }
    with open(out / "meta.json", "w", encoding="utf-8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=1)

    print(f"Wrote {len(final):,} words in {len(shards):,} shards to {out} ({time.time()-t0:.0f}s)", file=sys.stderr)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("input", help="Wiktextract JSONL file (.jsonl or .jsonl.gz), or - for stdin")
    ap.add_argument("--out", default="../site/public/data", help="output folder (default: ../site/public/data)")
    ap.add_argument("--min-stages", type=int, default=1, help="keep an etymology if it has at least this many stages…")
    ap.add_argument("--min-text", type=int, default=60, help="…or at least this many characters of text")
    ap.add_argument("--max-etymologies", type=int, default=3)
    ap.add_argument("--max-cousins", type=int, default=12)
    ap.add_argument("--max-shard-words", type=int, default=1200, help="split a shard into longer prefixes above this size")
    build(ap.parse_args(argv))


if __name__ == "__main__":
    main()
