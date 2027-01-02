"""Item 7 preview — renders a sample accepted quote with the app's own services/pdf.py (Today) and make_signed.py's pdf_signed.py (New),
turns the pages into pictures and writes one HTML page with Today / New switches. Sample data only; no database is touched.
usage: MONGO_URL=mongodb://127.0.0.1:1 python3 render_signed.py <backend dir> <out html>"""
import base64
import io
import math
import os
import sys

BE, OUT = sys.argv[1], sys.argv[2]
sys.path.insert(0, BE)
os.chdir(BE)
import pypdfium2  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402

from services import pdf as today  # noqa: E402
from services import pdf_signed as new  # noqa: E402


def signature(seed: float, w: int = 640, h: int = 180) -> str:
    """A made-up drawn signature (a looping pen line), as the signing page's canvas sends it: a PNG data URL."""
    im = Image.new("RGBA", (w, h), (255, 255, 255, 0))
    d = ImageDraw.Draw(im)
    pts = []
    for i in range(420):
        t = i / 419
        x = 30 + t * (w - 80)
        y = h / 2 + math.sin(t * 9 + seed) * 38 * (1 - t * 0.5) + math.sin(t * 31 + seed * 2) * 14
        pts.append((x, y))
    d.line(pts, fill=(20, 30, 60, 255), width=5, joint="curve")
    d.line([(w * 0.18, h * 0.78), (w * 0.82, h * 0.70)], fill=(20, 30, 60, 255), width=4)
    b = io.BytesIO()
    im.save(b, "PNG")
    return "data:image/png;base64," + base64.b64encode(b.getvalue()).decode()


AREAS = [{"id": "a1", "name": "Living & dining", "width": 6.2, "length": 4.8, "height": 2.7, "notes": "", "note_show_on_quote": False, "order": 0, "side": "interior"},
         {"id": "a2", "name": "Bedrooms", "width": 0, "length": 0, "height": 0, "notes": "", "note_show_on_quote": False, "order": 1, "side": "interior"}]
LINES = [
    {"id": "l1", "area_id": "a1", "kind": "custom", "category": "labour", "name": "Walls — two coats, low sheen", "qty": 1, "unit": "job", "rate": 1480, "hours": 14, "order": 0, "optional": False, "notes": "", "note_show_on_quote": False},
    {"id": "l2", "area_id": "a1", "kind": "custom", "category": "labour", "name": "Ceiling — two coats, flat", "qty": 1, "unit": "job", "rate": 620, "hours": 6, "order": 1, "optional": False, "notes": "", "note_show_on_quote": False},
    {"id": "l3", "area_id": "a1", "kind": "custom", "category": "labour", "name": "Skirting and architraves — semi gloss", "qty": 1, "unit": "job", "rate": 540, "hours": 5, "order": 2, "optional": False, "notes": "", "note_show_on_quote": False},
    {"id": "l4", "area_id": "a2", "kind": "custom", "category": "labour", "name": "Three bedrooms — walls and ceilings", "qty": 1, "unit": "job", "rate": 2350, "hours": 22, "order": 0, "optional": False, "notes": "", "note_show_on_quote": False},
    {"id": "l5", "area_id": "a2", "kind": "custom", "category": "material", "name": "Drop sheets and masking", "qty": 1, "unit": "job", "rate": 95, "order": 1, "optional": False, "notes": "", "note_show_on_quote": False},
]
EST = {"_id": "est-sample", "id": "est-sample", "estimate_number": "EST-0083", "status": "accepted", "estimate_type": "Residential Interior",
       "clientName": "Jo Rossi", "clientEmail": "jo.rossi@example.com", "clientPhone": "0415 555 404", "clientAddress": "9 Lower Plenty Road, Heidelberg VIC 3084",
       "jobAddressDetails": {"address": "9 Lower Plenty Road", "suburb": "Heidelberg", "state": "VIC", "postcode": "3084"},
       "createdAt": "2026-12-08T01:10:00+00:00", "accepted_at": "2026-12-15T05:12:00+00:00", "signer_name": "Jo Rossi", "signature_data_url": signature(0.4),
       "tax": {"enabled": True, "rate": 10, "label": "GST", "inclusive": False}, "discount": {"enabled": False}, "areas": AREAS, "lines": LINES,
       "est_duration": "6 days", "start_date": "2027-01-11", "_products_map": {}}
BP = {"business_name": "Sample Painting Co", "abn": "12 345 678 901", "address": "Unit 3, 20 Sample Rd, Preston VIC 3072", "phone": "03 9000 0000", "email": "hello@samplepainting.example",
      "owner_name": "Alex Owner", "signature_url": signature(2.1), "timezone": "Australia/Melbourne", "deposit_pct": 20,
      "payment_milestones": [{"label": "Deposit — on acceptance", "pct": 20}, {"label": "Progress", "pct": 40}, {"label": "On completion", "pct": 40}],
      "terms_and_conditions": "Validity: This estimate is valid for 30 days.\nVariations: Extra work is quoted and approved before it starts.\nAccess: The client gives clear access to the areas on the start day.\nPayment: Invoices are due within 7 days."}


def pages(b: bytes) -> list[str]:
    doc = pypdfium2.PdfDocument(b)
    out = []
    for i in range(len(doc)):
        im = doc[i].render(scale=1.6).to_pil()
        buf = io.BytesIO()
        im.convert("RGB").save(buf, "JPEG", quality=82)
        out.append("data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode())
    doc.close()
    return out


def text(b: bytes) -> str:
    doc = pypdfium2.PdfDocument(b)
    try:
        return "\n".join(doc[i].get_textpage().get_text_range() for i in range(len(doc)))
    finally:
        doc.close()


bp_nosig = {k: v for k, v in BP.items() if k != "signature_url"}
views = {
    "new": new.render_estimate_pdf(EST, BP),
    "nosig": new.render_estimate_pdf(EST, bp_nosig),
    "today": today.render_estimate_pdf(EST, BP),
    "crew": new.render_estimate_pdf(EST, BP, crew=True),
    "draft": new.render_estimate_pdf({**EST, "status": "sent"}, BP),
}
for k, b in views.items():
    open(f"/tmp/claude-0/s/636486737165/scratchpad/signed-{k}.pdf", "wb").write(b)
    t = text(b)
    print(k, "pages", len(pypdfium2.PdfDocument(b)), "| signed block:", "Signed and accepted" in t.upper().title() or "SIGNED AND ACCEPTED" in t, "| 'accepted online' :", "accepted online" in t)
imgs = {k: pages(b) for k, b in views.items() if k in ("new", "nosig", "today")}
WHAT = {
    "new": "New: an accepted quote ends with “Signed and accepted” — the client’s drawn signature, their name and when they accepted online (in your time zone), and your own saved signature beside it (Settings › Business). It sits just before the thank-you line. A quote that isn’t accepted, and the crew’s copy, don’t have it.",
    "nosig": "New, when you haven’t saved a signature in Settings › Business: only the client’s side shows.",
    "today": "Today: the accepted PDF shows “accepted” at the top, and the client’s signature is nowhere on it.",
}
btn = "border:1px solid #4A463F;background:transparent;color:#E9E6DF;border-radius:999px;padding:7px 12px;font:600 12.5px Arial,sans-serif;cursor:pointer;flex-shrink:0"
html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Signed quote PDF preview</title>
<style>html,body{{margin:0;background:#EDEBE6;font-family:Arial,sans-serif}}*{{box-sizing:border-box}}
.bar{{position:sticky;top:0;background:#1E1C1A;color:#fff;padding:10px 16px;z-index:2}}.t{{font:700 16px Georgia,serif}}.s{{font-size:12px;color:#B9B4A8;margin-left:8px}}
.chips{{display:flex;gap:6px;margin-top:8px;overflow-x:auto}}.chips button.on{{background:#fff !important;color:#1E1C1A !important;border-color:#fff !important}}
.what{{font-size:12px;color:#B9B4A8;margin-top:6px;max-width:980px}}.pages{{padding:16px;display:flex;flex-direction:column;align-items:center;gap:14px}}
.pages img{{width:100%;max-width:820px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.12);display:block}}.v{{display:none}}.v.on{{display:flex}}</style></head><body>
<div class="bar"><div><span class="t">Signed quote PDF — preview</span><span class="s">The app's own quote PDF code · sample accepted quote EST-0083</span></div>
<div class="chips">{''.join(f'<button type="button" data-v="{k}" style="{btn}">{l}</button>' for k, l in (("new", "New"), ("nosig", "New · no saved signature of yours"), ("today", "Today")))}</div>
<div class="what" id="what"></div></div>
{''.join(f'<div class="pages v" id="v-{k}">' + ''.join(f'<img alt="Page {i + 1}" src="{src}"/>' for i, src in enumerate(v)) + '</div>' for k, v in imgs.items())}
<script>
var W={__import__('json').dumps(WHAT)};
function show(k){{document.querySelectorAll('.v').forEach(function(e){{e.classList.toggle('on',e.id==='v-'+k)}});document.querySelectorAll('.chips button').forEach(function(b){{b.classList.toggle('on',b.dataset.v===k)}});document.getElementById('what').textContent=W[k];var p=document.getElementById('v-'+k);var last=p.lastElementChild;if(last)last.scrollIntoView({{block:'start'}});window.scrollTo(0,0);}}
document.querySelectorAll('.chips button').forEach(function(b){{b.addEventListener('click',function(){{show(b.dataset.v)}})}});show('new');
</script></body></html>"""
open(OUT, "w").write(html)
print("wrote", OUT, len(html))
