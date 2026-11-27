"""Generate Tailwind-like utility CSS for static HTML mockups."""
from pathlib import Path

out = []
a = out.append

a("""/* Tailwind-like utilities for SVG HTML transcriptions.
   Artboards: 1440x1024 desktop, 390x844 mobile.
   No build step: class names match Tailwind conventions. */

:root {
  --ink: #18332d;
  --ink-2: #17211d;
  --muted: #667a74;
  --muted-2: #5e6b65;
  --page: #f7faf8;
  --page-2: #f7f8f7;
  --page-3: #f4f5f1;
  --surface: #ffffff;
  --border: #dfe8e4;
  --border-2: #d8dfdb;
  --search: #f3f6f5;
  --cart: #e9f1ed;
  --chip: #edf4f0;
  --primary: #0b6b4f;
  --primary-2: #17674e;
  --primary-soft: #e7f4ef;
  --nav-soft: #d9eee6;
  --gold: #f5c96d;
  --gold-2: #e8bd73;
  --hero-from: #163f36;
  --hero-to: #2e6758;
  --hero-kicker: #c5ddd5;
  --hero-sub: #dbe9e4;
  --warn: #9a6700;
  --warn-2: #a45d12;
  --warn-soft: #fff3d6;
  --warn-soft-2: #fff8e8;
  --danger: #b42318;
  --danger-2: #b33a32;
  --danger-soft: #fdecec;
  --info-soft: #eaf2ff;
  --sidebar: #f1f6f3;
  --field: #aebdb7;
  --font: Inter, "Segoe UI", Arial, sans-serif;
}

*, *::before, *::after { box-sizing: border-box; }
html, body {
  margin: 0;
  min-height: 100%;
  background: var(--page);
  color: var(--ink);
  font-family: var(--font);
}
img, svg { display: block; max-width: 100%; }
button { font: inherit; color: inherit; border: 0; background: none; cursor: default; }
p, h1, h2, h3, h4, ul { margin: 0; }

""")

# display / position
for name, val in {
    "block": "display:block",
    "inline-block": "display:inline-block",
    "inline-flex": "display:inline-flex",
    "flex": "display:flex",
    "grid": "display:grid",
    "hidden": "display:none",
    "relative": "position:relative",
    "absolute": "position:absolute",
    "sticky": "position:sticky",
    "inset-0": "inset:0",
    "overflow-hidden": "overflow:hidden",
    "overflow-visible": "overflow:visible",
    "overflow-auto": "overflow:auto",
    "overflow-y-auto": "overflow-y:auto",
    "pointer-events-none": "pointer-events:none",
    "mx-auto": "margin-left:auto;margin-right:auto",
    "ml-auto": "margin-left:auto",
    "mr-auto": "margin-right:auto",
    "mt-auto": "margin-top:auto",
    "mb-auto": "margin-bottom:auto",
    "flex-1": "flex:1 1 0%",
    "flex-none": "flex:none",
    "flex-col": "flex-direction:column",
    "flex-row": "flex-direction:row",
    "flex-wrap": "flex-wrap:wrap",
    "items-start": "align-items:flex-start",
    "items-center": "align-items:center",
    "items-end": "align-items:flex-end",
    "items-baseline": "align-items:baseline",
    "items-stretch": "align-items:stretch",
    "justify-start": "justify-content:flex-start",
    "justify-center": "justify-content:center",
    "justify-end": "justify-content:flex-end",
    "justify-between": "justify-content:space-between",
    "self-end": "align-self:flex-end",
    "self-center": "align-self:center",
    "self-start": "align-self:flex-start",
    "place-items-center": "place-items:center",
    "text-left": "text-align:left",
    "text-center": "text-align:center",
    "text-right": "text-align:right",
    "uppercase": "text-transform:uppercase",
    "truncate": "overflow:hidden;text-overflow:ellipsis;white-space:nowrap",
    "whitespace-nowrap": "white-space:nowrap",
    "leading-none": "line-height:1",
    "leading-tight": "line-height:1.15",
    "leading-snug": "line-height:1.25",
    "leading-normal": "line-height:1.4",
    "tracking-wide": "letter-spacing:.04em",
    "tracking-wider": "letter-spacing:1.4px",
    "tracking-widest": "letter-spacing:2px",
    "font-normal": "font-weight:400",
    "font-medium": "font-weight:500",
    "font-semibold": "font-weight:600",
    "font-bold": "font-weight:700",
    "font-extrabold": "font-weight:800",
    "shrink-0": "flex-shrink:0",
    "min-w-0": "min-width:0",
    "w-full": "width:100%",
    "h-full": "height:100%",
    "min-h-full": "min-height:100%",
    "max-w-full": "max-width:100%",
    "border": "border-width:1px;border-style:solid;border-color:var(--border)",
    "border-2": "border-width:2px;border-style:solid",
    "border-t": "border-top:1px solid var(--border)",
    "border-b": "border-bottom:1px solid var(--border-2)",
    "border-0": "border:0",
    "shadow-sm": "box-shadow:0 3px 10px rgba(21,59,45,.08)",
    "shadow": "box-shadow:0 5px 16px rgba(24,51,45,.08)",
    "shadow-lg": "box-shadow:0 18px 40px rgba(23,54,46,.12)",
    "rounded-none": "border-radius:0",
    "rounded-sm": "border-radius:4px",
    "rounded": "border-radius:8px",
    "rounded-md": "border-radius:10px",
    "rounded-lg": "border-radius:12px",
    "rounded-xl": "border-radius:16px",
    "rounded-2xl": "border-radius:20px",
    "rounded-3xl": "border-radius:24px",
    "rounded-full": "border-radius:9999px",
    "size-full": "width:100%;height:100%",
    "object-cover": "object-fit:cover",
    "z-0": "z-index:0",
    "z-10": "z-index:10",
}.items():
    a(f".{name} {{ {val}; }}\n")

a("\n")

# colors
colors = {
    "bg-page": "background:var(--page)",
    "bg-page-2": "background:var(--page-2)",
    "bg-page-3": "background:var(--page-3)",
    "bg-white": "background:var(--surface)",
    "bg-ink": "background:var(--ink)",
    "bg-primary": "background:var(--primary)",
    "bg-primary-2": "background:var(--primary-2)",
    "bg-primary-soft": "background:var(--primary-soft)",
    "bg-nav-soft": "background:var(--nav-soft)",
    "bg-gold": "background:var(--gold)",
    "bg-gold-2": "background:var(--gold-2)",
    "bg-search": "background:var(--search)",
    "bg-cart": "background:var(--cart)",
    "bg-chip": "background:var(--chip)",
    "bg-sidebar": "background:var(--sidebar)",
    "bg-warn-soft": "background:var(--warn-soft)",
    "bg-warn-soft-2": "background:var(--warn-soft-2)",
    "bg-danger-soft": "background:var(--danger-soft)",
    "bg-info-soft": "background:var(--info-soft)",
    "bg-hero": "background:linear-gradient(90deg,var(--hero-from),var(--hero-to))",
    "bg-hero-diag": "background:linear-gradient(135deg,#123C32,#1F5C49)",
    "bg-muted-bar": "background:#173f34",
    "bg-skeleton": "background:#eef1ef",
    "bg-skeleton-2": "background:#f2f4f3",
    "bg-skeleton-3": "background:#e1e6e3",
    "bg-unavailable": "background:#eef1ef",
    "text-ink": "color:var(--ink)",
    "text-strong": "color:var(--ink-2)",
    "text-muted": "color:var(--muted)",
    "text-muted-2": "color:var(--muted-2)",
    "text-white": "color:#fff",
    "text-primary": "color:var(--primary)",
    "text-primary-2": "color:var(--primary-2)",
    "text-gold": "color:var(--gold)",
    "text-kicker": "color:var(--hero-kicker)",
    "text-hero-sub": "color:var(--hero-sub)",
    "text-warn": "color:var(--warn)",
    "text-warn-2": "color:var(--warn-2)",
    "text-danger": "color:var(--danger)",
    "text-danger-2": "color:var(--danger-2)",
    "text-placeholder": "color:#87948f",
    "text-label": "color:#273b34",
    "text-gold-label": "color:#a36a20",
    "border-border": "border-color:var(--border)",
    "border-border-2": "border-color:var(--border-2)",
    "border-primary": "border-color:var(--primary)",
    "border-primary-2": "border-color:var(--primary-2)",
    "border-field": "border-color:var(--field)",
    "border-warn": "border-color:#e9c77c",
    "border-danger": "border-color:var(--danger)",
    "border-nav": "border-color:#e5ece8",
    "fill-none": "fill:none",
}
for name, val in colors.items():
    a(f".{name} {{ {val}; }}\n")

a("\n")

# typography sizes (Tailwind + mockup extras)
text = {
    "text-[8px]": "font-size:8px",
    "text-[9px]": "font-size:9px",
    "text-[10px]": "font-size:10px",
    "text-[11px]": "font-size:11px",
    "text-xs": "font-size:12px",
    "text-[13px]": "font-size:13px",
    "text-sm": "font-size:14px",
    "text-[15px]": "font-size:15px",
    "text-base": "font-size:16px",
    "text-[17px]": "font-size:17px",
    "text-lg": "font-size:18px",
    "text-[19px]": "font-size:19px",
    "text-xl": "font-size:20px",
    "text-[21px]": "font-size:21px",
    "text-[24px]": "font-size:24px",
    "text-[25px]": "font-size:25px",
    "text-[26px]": "font-size:26px",
    "text-[27px]": "font-size:27px",
    "text-[28px]": "font-size:28px",
    "text-[30px]": "font-size:30px",
    "text-[32px]": "font-size:32px",
    "text-[34px]": "font-size:34px",
    "text-[42px]": "font-size:42px",
    "text-[44px]": "font-size:44px",
}
for name, val in text.items():
    esc = name.replace("[", "\\[").replace("]", "\\]")
    a(f".{esc} {{ {val}; }}\n")

a("\n")

# Tailwind spacing scale (4px)
scale = {
    0: 0, 0.5: 2, 1: 4, 1.5: 6, 2: 8, 2.5: 10, 3: 12, 3.5: 14, 4: 16,
    5: 20, 6: 24, 7: 28, 8: 32, 9: 36, 10: 40, 11: 44, 12: 48, 14: 56,
    16: 64, 20: 80, 24: 96, 28: 112, 32: 128, 36: 144, 40: 160, 44: 176,
    48: 192, 52: 208, 56: 224, 60: 240, 64: 256, 72: 288, 80: 320, 96: 384,
}

def cls(n):
    if isinstance(n, float) and n != int(n):
        return str(n).replace(".", "\\.")
    return str(int(n) if float(n) == int(n) else n)

props = [
    ("p", "padding"),
    ("px", "padding-left", "padding-right"),
    ("py", "padding-top", "padding-bottom"),
    ("pt", "padding-top"),
    ("pr", "padding-right"),
    ("pb", "padding-bottom"),
    ("pl", "padding-left"),
    ("m", "margin"),
    ("mx", "margin-left", "margin-right"),
    ("my", "margin-top", "margin-bottom"),
    ("mt", "margin-top"),
    ("mr", "margin-right"),
    ("mb", "margin-bottom"),
    ("ml", "margin-left"),
    ("gap", "gap"),
    ("gap-x", "column-gap"),
    ("gap-y", "row-gap"),
    ("w", "width"),
    ("h", "height"),
    ("min-w", "min-width"),
    ("min-h", "min-height"),
    ("max-w", "max-width"),
    ("max-h", "max-height"),
    ("top", "top"),
    ("right", "right"),
    ("bottom", "bottom"),
    ("left", "left"),
    ("size", "width", "height"),
]

for n, px in scale.items():
    c = cls(n)
    for spec in props:
        prefix, *keys = spec
        body = ";".join(f"{k}:{px}px" for k in keys)
        a(f".{prefix}-{c} {{ {body}; }}\n")

a("\n")

# Extra pixel-perfect sizes used by mockups (Tailwind arbitrary syntax)
extra_px = sorted(set([
    5, 14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 52, 54, 58, 62, 66, 70, 74, 76, 78,
    82, 84, 86, 88, 90, 94, 98, 102, 106, 108, 118, 122, 132, 136, 138, 142, 148,
    150, 152, 154, 164, 166, 168, 170, 171, 172, 178, 182, 186, 188, 190, 194, 196,
    204, 212, 214, 216, 218, 220, 222, 226, 232, 236, 238, 246, 248, 250, 255, 266,
    270, 278, 282, 286, 289, 294, 300, 306, 310, 334, 342, 350, 358, 362, 390, 408,
    416, 454, 520, 550, 552, 584, 588, 590, 640, 644, 670, 720, 756, 830, 844, 894,
    1024, 1102, 1190, 1312, 1440,
]))

arb_props = {
    "w": "width",
    "h": "height",
    "min-w": "min-width",
    "min-h": "min-height",
    "max-w": "max-width",
    "max-h": "max-height",
    "p": "padding",
    "px": ("padding-left", "padding-right"),
    "py": ("padding-top", "padding-bottom"),
    "pt": "padding-top",
    "pr": "padding-right",
    "pb": "padding-bottom",
    "pl": "padding-left",
    "m": "margin",
    "mt": "margin-top",
    "mr": "margin-right",
    "mb": "margin-bottom",
    "ml": "margin-left",
    "mx": ("margin-left", "margin-right"),
    "gap": "gap",
    "top": "top",
    "right": "right",
    "bottom": "bottom",
    "left": "left",
    "size": ("width", "height"),
    "rounded": "border-radius",
}

# Only emit a subset of arb props to keep file smaller: w/h/size/mt/ml/mr/mb/pt/px/gap/top/left/rounded
arb_use = ["w", "h", "size", "mt", "ml", "mr", "mb", "pt", "px", "pl", "pr", "gap", "top", "left", "right", "bottom", "rounded", "min-h", "max-w"]
for px in extra_px:
    for prefix in arb_use:
        keys = arb_props[prefix]
        if isinstance(keys, str):
            keys = (keys,)
        body = ";".join(f"{k}:{px}px" for k in keys)
        a(f".{prefix}-\\[{px}px\\] {{ {body}; }}\n")

a("""
.grid-cols-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.grid-cols-4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }
.col-span-2 { grid-column: span 2 / span 2; }
.row-span-2 { grid-row: span 2 / span 2; }

.opacity-45 { opacity: .45; }
.opacity-50 { opacity: .5; }
.opacity-90 { opacity: .9; }

.stroke-muted { stroke: var(--muted); }
.stroke-ink { stroke: var(--ink); }

.artboard-desktop { width: 1440px; height: 1024px; }
.artboard-mobile { width: 390px; height: 844px; }

.staff-main { width: 1190px; }
.staff-side { width: 250px; }
""")

path = Path(__file__).with_name("html-mockup.css")
path.write_text("".join(out), encoding="utf-8")
print(f"Wrote {path} ({path.stat().st_size} bytes, {len(out)} rules-ish)")
