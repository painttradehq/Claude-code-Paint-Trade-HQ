"""Variations round — the four final app files, from GitHub main, as Josh chose on the preview (prices before GST in the Variations section).
Same change as make_variations.py's New copies, written as the real files (imports back to './Variations' / './QuoteDetails'), with the pieces it leaves unused taken out:
  Builder.tsx      — no variation rows / '+ $x' inside the areas (the `vars` lines go), Variations section after the areas, Paint for this job before the total
  Variations.tsx   — + VariationsSection; AreaPlus, VariationRows, WholeJobVariations, TotalNowRows, variationsOf, VTag, COLS go (nothing else uses them)
  QuoteDetails.tsx — Quote total on an accepted quote with variations: big figure = total now; Quote as accepted · Approved variations · Total now · Includes GST; no 'Add a discount' on an accepted quote
  estimates.tsx    — one amount per row (quote + approved variations); the separate variations line and its `vr` go
Usage: python3 make_variations_final.py <frontend dir> <out dir>"""
import re
import subprocess
import sys
from pathlib import Path

FE, OUT = Path(sys.argv[1]), Path(sys.argv[2])
OUT.mkdir(parents=True, exist_ok=True)
V2 = FE / "components/estimate/v2"


def rep(s: str, a: str, b: str, n: int = 1) -> str:
    assert s.count(a) == n, (s.count(a), a[:100])
    return s.replace(a, b)


def cut_block(s: str, start: str, end: str) -> str:
    """Remove from the line holding `start` up to (not including) the line holding `end`."""
    i = s.index(start); i = s.rfind("\n", 0, i) + 1
    j = s.index(end, i); j = s.rfind("\n", 0, j) + 1
    return s[:i] + s[j:]


# ── Variations.tsx: the New section in (from the preview script), the old pieces out
subprocess.run([sys.executable, str(Path(__file__).with_name("make_variations.py")), str(FE)], check=True, stdout=subprocess.DEVNULL)
v = (V2 / "Variations.new.tsx").read_text()
v = rep(v, "const COLS = 'minmax(0,1fr) 78px 58px 84px 92px 28px';\n", "")
v = cut_block(v, "export const variationsOf = ", "/** New — one Variations section")   # variationsOf, VTag, AreaPlus, VariationRows
v = re.sub(r"\n/\*\* New — one Variations section", "\n/** One Variations section", v)
v = cut_block(v, "/** Whole job — shown for the variations", "const row: React.CSSProperties = ")  # WholeJobVariations
v = cut_block(v, "/** Under the Quote total's own rows", "export function VariationPanel(")     # TotalNowRows
(OUT / "Variations.tsx").write_text(v)

# ── QuoteDetails.tsx: the New copy, importing from './Variations'
q = (V2 / "QuoteDetails.new.tsx").read_text()
q = rep(q, "import { variationBlock } from './Variations.new';", "import { variationBlock } from './Variations';")
(OUT / "QuoteDetails.tsx").write_text(q)

# ── Builder.tsx: the New copy, imports back, the empty `vars` and what used it out
b = (V2 / "Builder.new.tsx").read_text()
b = rep(b, "import { AreaPlus, VariationPanel, VariationRows, VariationsSection, variationBlock } from './Variations.new';", "import { VariationPanel, VariationsSection, variationBlock } from './Variations';")
b = rep(b, "import { QuoteDetailsDrawer, QuoteTotal } from './QuoteDetails.new';", "import { QuoteDetailsDrawer, QuoteTotal } from './QuoteDetails';")
b = rep(b, "    const vars: any[] = [];  // New: no variation rows inside the areas — they have their own section after the areas\n", "")
b = rep(b, "      {vars.length > 0 && <div style={{ textAlign: 'right', paddingTop: 4 }}><AreaPlus items={vars} testID={`area-plus-${key}`} /></div>}\n", "")
b = rep(b, "<AreaPlus items={vars} testID={`area-plus-${key}`} />", "")
b = rep(b, "        <VariationRows items={vars} onOpen={b.setVOpen} />\n", "")
b = rep(b, "      <VariationRows items={vars} onOpen={b.setVOpen} />\n", "")
for word in ("vars", "AreaPlus", "VariationRows", "WholeJobVariations", "variationsOf"):
    assert not re.search(rf"\b{word}\b", b), word
(OUT / "Builder.tsx").write_text(b)

# ── estimates.tsx: the New copy, without the now-unused `vr`
e = (FE / "app/admin/estimates.vnew.tsx").read_text()
e = rep(e, " const vr = e.status === 'accepted' && e.variations?.count > 0;", "")
assert not re.search(r"\bvr\b", e)
(OUT / "estimates.tsx").write_text(e)
for w in ("AreaPlus", "VariationRows", "WholeJobVariations", "TotalNowRows", "variationsOf", "VTag", "COLS"):
    assert not re.search(rf"\b{w}\b", v), ("Variations.tsx still has", w)
print("wrote", sorted(p.name for p in OUT.iterdir()))
