#!/usr/bin/env python3
"""Sprawdza szablony JSON i grupy sekcji względem schematów sekcji (typy, id ustawień, wartości select/range, bloki)."""
import json, os, re, sys, glob

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
errors = []


def load_json(path):
    txt = open(path, encoding="utf-8").read()
    txt = re.sub(r"^\s*/\*.*?\*/", "", txt, flags=re.S)
    return json.loads(txt)


def schema(stype):
    p = os.path.join(ROOT, "sections", stype + ".liquid")
    if not os.path.exists(p):
        return None
    s = open(p, encoding="utf-8").read()
    m = re.search(r"{%-?\s*schema\s*-?%}(.*?){%-?\s*endschema\s*-?%}", s, re.S)
    return json.loads(m.group(1)) if m else {}


def check_value(where, st, val):
    t = st["type"]
    if t in ("select", "radio"):
        if val not in [o["value"] for o in st["options"]]:
            errors.append("%s: '%s'=%r not in options" % (where, st["id"], val))
    elif t == "range":
        if not (st["min"] <= val <= st["max"]) or (val - st["min"]) % st["step"]:
            errors.append("%s: '%s'=%r out of range/step" % (where, st["id"], val))
    elif t == "checkbox" and not isinstance(val, bool):
        errors.append("%s: '%s' not bool" % (where, st["id"]))


def check_settings(where, defs, values):
    byid = {s["id"]: s for s in defs if "id" in s}
    for k, v in (values or {}).items():
        if k not in byid:
            errors.append("%s: unknown setting '%s'" % (where, k))
        else:
            check_value(where, byid[k], v)


def check_schema_defaults(stype, sch):
    for st in sch.get("settings", []):
        if "default" in st and "id" in st:
            check_value("schema %s" % stype, st, st["default"])
    for b in sch.get("blocks", []):
        for st in b.get("settings", []):
            if "default" in st and "id" in st:
                check_value("schema %s/%s" % (stype, b["type"]), st, st["default"])
    for pr in sch.get("presets", []):
        for b in pr.get("blocks", []) if isinstance(pr.get("blocks"), list) else pr.get("blocks", {}).values():
            bdef = next((x for x in sch.get("blocks", []) if x["type"] == b["type"]), None)
            if not bdef:
                errors.append("preset %s: unknown block %s" % (stype, b["type"]))
            else:
                check_settings("preset %s/%s" % (stype, b["type"]), bdef.get("settings", []), b.get("settings"))


def check_section(where, sec):
    sch = schema(sec["type"])
    if sch is None:
        errors.append("%s: missing section file %s" % (where, sec["type"]))
        return
    check_settings(where, sch.get("settings", []), sec.get("settings"))
    bdefs = {b["type"]: b for b in sch.get("blocks", [])}
    blocks = sec.get("blocks", {})
    if "max_blocks" in sch and len(blocks) > sch["max_blocks"]:
        errors.append("%s: too many blocks" % where)
    counts = {}
    for bid, b in blocks.items():
        if b["type"] not in bdefs and not b["type"].startswith("@"):
            errors.append("%s: unknown block type %s" % (where, b["type"]))
            continue
        counts[b["type"]] = counts.get(b["type"], 0) + 1
        bd = bdefs.get(b["type"], {})
        if "limit" in bd and counts[b["type"]] > bd["limit"]:
            errors.append("%s: block limit exceeded %s" % (where, b["type"]))
        check_settings("%s/%s" % (where, bid), bd.get("settings", []), b.get("settings"))
    if set(sec.get("block_order", [])) != set(blocks.keys()):
        errors.append("%s: block_order mismatch" % where)


for f in sorted(glob.glob(os.path.join(ROOT, "sections", "*.liquid"))):
    st = os.path.basename(f)[:-7]
    sch = schema(st)
    if sch:
        check_schema_defaults(st, sch)

for f in sorted(glob.glob(os.path.join(ROOT, "templates", "*.json")) + glob.glob(os.path.join(ROOT, "sections", "*.json"))):
    d = load_json(f)
    name = os.path.relpath(f, ROOT)
    for sid, sec in d["sections"].items():
        check_section("%s#%s" % (name, sid), sec)
    if set(d["order"]) != set(d["sections"].keys()):
        errors.append("%s: order mismatch" % name)

for f in glob.glob(os.path.join(ROOT, "config", "*.json")) + glob.glob(os.path.join(ROOT, "locales", "*.json")):
    try:
        load_json(f)
    except Exception as e:
        errors.append("%s: invalid JSON %s" % (f, e))

print("\n".join(errors) if errors else "OK – templates, groups, schemas and locale JSON valid")
sys.exit(1 if errors else 0)
