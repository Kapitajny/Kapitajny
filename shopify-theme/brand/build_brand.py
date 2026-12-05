#!/usr/bin/env python3
"""Generuje pliki SVG identyfikacji marki KLARVO.

Wszystkie kształty są konstruowane geometrycznie (siatka, stała grubość kreski),
dzięki czemu logo jest w pełni powtarzalne i skalowalne.
Uruchom:  python3 build_brand.py   (pliki trafią do katalogu brand/ i ../assets/)
"""
import math, os

DARK = "#0B0B0C"
LIGHT = "#FFFFFF"
ASSET_FILES = ("favicon.svg", "klarvo-logo-dark.svg", "klarvo-icon-dark.svg")
HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(HERE, "..", "assets")


def f(n):
    return ("%.2f" % n).rstrip("0").rstrip(".")


def ext(p, q, t):
    """Punkt na prostej p->q przedłużonej o t jednostek za q."""
    dx, dy = q[0] - p[0], q[1] - p[1]
    l = math.hypot(dx, dy)
    return (q[0] + dx / l * t, q[1] + dy / l * t)


# ---------------------------------------------------------------- sygnet
# Sygnet = pionowa kapsuła (sylwetka robota / tafla okna) + szewron,
# które razem tworzą literę K. Siatka 36 x 38.
SYG_H = 38.0
SYG_SW = 4.4  # grubość szewronu


def sygnet_shapes(color, ox=0.0, oy=0.0, scale=1.0, cid="k"):
    s = scale
    pill = '<rect x="%s" y="%s" width="%s" height="%s" rx="%s" fill="%s"/>' % (
        f(ox), f(oy), f(18 * s), f(38 * s), f(9 * s), color)
    v = (ox + 20.6 * s, oy + 19 * s)
    a = (ox + 33 * s, oy + 0)
    b = (ox + 33 * s, oy + 38 * s)
    a2, b2 = ext(v, a, 6 * s), ext(v, b, 6 * s)
    clip = '<clipPath id="%s"><rect x="%s" y="%s" width="%s" height="%s"/></clipPath>' % (
        cid, f(ox), f(oy), f(40 * s), f(38 * s))
    chev = ('<path d="M%s %sL%s %sL%s %s" fill="none" stroke="%s" stroke-width="%s" '
            'stroke-linejoin="miter" stroke-miterlimit="10" clip-path="url(#%s)"/>') % (
        f(a2[0]), f(a2[1]), f(v[0]), f(v[1]), f(b2[0]), f(b2[1]), color, f(SYG_SW * s), cid)
    return clip, pill + chev


SYG_W = 35.65  # prawa krawędź szewronu na wysokości 0 i 38


# ---------------------------------------------------------------- logotyp
# Litery geometryczne, kreska 4.6, wysokość wersalików 32, końcówki ścięte poziomo
# (przycięcie do pasa 0..32).
CAP = 32.0
SW = 4.6
H = SW / 2
TRACK = 10.0


def letter_K(x):
    v = (x + 9.6, 16)
    a = (x + 24.5, 0)
    b = (x + 24.5, 32)
    a2, b2 = ext(v, a, 6), ext(v, b, 6)
    d = "M%s -2V34" % f(x + H)
    d += " M%s %sL%s %sL%s %s" % (f(a2[0]), f(a2[1]), f(v[0]), f(v[1]), f(b2[0]), f(b2[1]))
    return d, 27.3


def letter_L(x):
    return "M%s -2V%s H%s" % (f(x + H), f(CAP - H), f(x + 20)), 20


def letter_A(x):
    # Λ bez poprzeczki – wierzchołek ścięty poziomo
    apex = (x + 13.5, 0)
    l = (x + 0.8, 32)
    r = (x + 26.2, 32)
    apex_up = (x + 13.5, -4)
    l2, r2 = ext(apex, l, 6), ext(apex, r, 6)
    return "M%s %sL%s %sL%s %s" % (f(l2[0]), f(l2[1]), f(apex[0]), f(apex[1] - 3.5),
                                    f(r2[0]), f(r2[1])), 27


def letter_R(x):
    bowl_r = 7.9
    top = H
    mid = top + 2 * bowl_r
    bx = x + 13.2
    d = "M%s 34V%s H%s A%s %s 0 0 1 %s %s H%s" % (
        f(x + H), f(top), f(bx), f(bowl_r), f(bowl_r), f(bx), f(mid), f(x + H))
    p = (x + 11.4, mid)
    q = (x + 22.6, 32)
    q2 = ext(p, q, 6)
    d += " M%s %sL%s %s" % (f(p[0]), f(p[1]), f(q2[0]), f(q2[1]))
    return d, 24


def letter_V(x):
    bot = (x + 13.5, 32)
    l = (x + 0.8, 0)
    r = (x + 26.2, 0)
    l2, r2 = ext(bot, l, 6), ext(bot, r, 6)
    return "M%s %sL%s %sL%s %s" % (f(l2[0]), f(l2[1]), f(bot[0]), f(bot[1] + 3.5),
                                    f(r2[0]), f(r2[1])), 27


def letter_O(x):
    r = 16 - H
    cx = x + 16.4
    # okrąg z lekkim optycznym przekroczeniem linii (overshoot)
    return ('C', cx, 16, r + 0.45), 32.8


def logotype_paths(color, ox=0.0, oy=0.0, cid="cap"):
    x = 0.0
    strokes, extra = [], []
    for fn in (letter_K, letter_L, letter_A, letter_R, letter_V, letter_O):
        d, w = fn(x)
        if isinstance(d, tuple):
            _, cx, cy, r = d
            extra.append('<circle cx="%s" cy="%s" r="%s" fill="none" stroke="%s" stroke-width="%s"/>'
                         % (f(cx + ox), f(cy + oy), f(r), color, f(SW)))
        else:
            strokes.append(d)
        x += w + TRACK
    width = x - TRACK
    clip = '<clipPath id="%s"><rect x="%s" y="%s" width="%s" height="%s"/></clipPath>' % (
        cid, f(ox - 2), f(oy), f(width + 4), f(CAP))
    g = ('<g transform="translate(%s %s)"><path d="%s" fill="none" stroke="%s" stroke-width="%s" '
         'stroke-linejoin="miter" stroke-miterlimit="12" clip-path="url(#%s)"/></g>') % (
        f(ox), f(oy), " ".join(strokes), color, f(SW), cid + "l")
    clip_local = '<clipPath id="%sl"><rect x="-2" y="0" width="%s" height="%s"/></clipPath>' % (
        cid, f(width + 4), f(CAP))
    return clip_local, g + "".join(extra), width


def svg(w, h, defs, body, title, pad=0):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s %s %s %s" role="img" aria-label="%s">'
            '<title>%s</title><defs>%s</defs>%s</svg>\n') % (
        f(-pad), f(-pad), f(w + 2 * pad), f(h + 2 * pad), title, title, defs, body)


def build():
    out = {}
    for name, col in (("dark", DARK), ("light", LIGHT)):
        # sygnet
        c, b = sygnet_shapes(col, cid="ks")
        out["klarvo-sygnet-%s.svg" % name] = svg(SYG_W, SYG_H, c, b, "KLARVO")
        # logotyp
        c, b, w = logotype_paths(col, cid="kl")
        out["klarvo-logotype-%s.svg" % name] = svg(w, CAP, c, b, "KLARVO", pad=0.6)
        # logo poziome: sygnet + logotyp
        s = 44 / SYG_H
        c1, b1 = sygnet_shapes(col, 0, 0, s, cid="ks")
        gap = 20
        c2, b2, w2 = logotype_paths(col, SYG_W * s + gap, (44 - CAP) / 2, cid="kl")
        out["klarvo-logo-%s.svg" % name] = svg(SYG_W * s + gap + w2, 44, c1 + c2, b1 + b2, "KLARVO", pad=0.6)
        # znak w kontenerze (ikona aplikacji / favicon)
        bg, fg = (DARK, LIGHT) if name == "dark" else (LIGHT, DARK)
        s2 = 38 / SYG_H
        ox = (64 - SYG_W * s2) / 2 + 0.6
        c3, b3 = sygnet_shapes(fg, ox, 13, s2, cid="ki")
        out["klarvo-icon-%s.svg" % name] = svg(64, 64, c3, '<rect width="64" height="64" rx="16" fill="%s"/>' % bg + b3, "KLARVO")
    out["favicon.svg"] = out["klarvo-icon-dark.svg"]
    write_snippet()
    for fn, content in out.items():
        with open(os.path.join(HERE, fn), "w") as fh:
            fh.write(content)
        if os.path.isdir(ASSETS) and fn in ASSET_FILES:
            with open(os.path.join(ASSETS, fn), "w") as fh:
                fh.write(content)
    return out


def inline(w, h, defs, body, pad=0.6):
    return ('<svg class="klarvo-logo {{ class }}" xmlns="http://www.w3.org/2000/svg" viewBox="%s %s %s %s" '
            'width="%s" height="%s" focusable="false" aria-hidden="true">'
            '<defs>%s</defs>%s</svg>') % (f(-pad), f(-pad), f(w + 2 * pad), f(h + 2 * pad),
                                          f(w + 2 * pad), f(h + 2 * pad), defs, body)


def write_snippet():
    """Snippet Liquid z logo w kolorze currentColor (dopasowuje się do schematu kolorów)."""
    col = "currentColor"
    c, b = sygnet_shapes(col, cid="klv-s-{{ uid }}")
    syg = inline(SYG_W, SYG_H, c, b)
    c, b, w = logotype_paths(col, cid="klv-t-{{ uid }}")
    typ = inline(w, CAP, c, b)
    s = 44 / SYG_H
    c1, b1 = sygnet_shapes(col, 0, 0, s, cid="klv-s-{{ uid }}")
    c2, b2, w2 = logotype_paths(col, SYG_W * s + 20, (44 - CAP) / 2, cid="klv-t-{{ uid }}")
    logo = inline(SYG_W * s + 20 + w2, 44, c1 + c2, b1 + b2)
    liquid = """{%- comment -%}
  Logo marki KLARVO jako inline SVG w kolorze currentColor.
  Plik generowany automatycznie przez brand/build_brand.py – nie edytuj ręcznie.

  Parametry:
  - type: 'logo' (sygnet + logotyp, domyślnie) | 'sygnet' | 'logotype'
  - uid: unikalny identyfikator instancji (wymagany, gdy logo występuje kilka razy na stronie)
  - class: dodatkowe klasy CSS
{%- endcomment -%}
{%- liquid
  assign uid = uid | default: 'logo' | handleize
  assign type = type | default: 'logo'
-%}
{%- case type -%}
  {%- when 'sygnet' -%}
    SYG
  {%- when 'logotype' -%}
    TYP
  {%- else -%}
    LOGO
{%- endcase -%}
""".replace("SYG", syg).replace("TYP", typ).replace("LOGO", logo)
    snip = os.path.join(HERE, "..", "snippets", "klarvo-logo.liquid")
    if os.path.isdir(os.path.dirname(snip)):
        with open(snip, "w") as fh:
            fh.write(liquid)


if __name__ == "__main__":
    for k in build():
        print(k)
