"""Verdict check for Round C9: run the live repo's _pdf_bytes (main e009140) with a drawn crew signature, then locked_copy, and render page images."""
import ast, base64, io, sys, types, html
from datetime import UTC, datetime
REPO = sys.argv[1]; OUT = sys.argv[2]
sys.path.insert(0, REPO + "/backend")
blobs = types.ModuleType("services.blobs"); blobs.inline_blob_urls_sync = lambda s: s
dbm = types.ModuleType("database"); dbm.db = None; sys.modules["database"] = dbm  # no database in this check
import services  # namespace/package
sys.modules["services.blobs"] = blobs; services.blobs = blobs
from services import pdf as pdf_service  # the real _render, _css, locked_copy

src = open(REPO + "/backend/routes/contracts.py").read()
fn = next(n for n in ast.parse(src).body if isinstance(n, ast.FunctionDef) and n.name == "_pdf_bytes")
ns = {"html": html, "datetime": datetime, "UTC": UTC}
exec(compile(ast.Module(body=[fn], type_ignores=[]), "contracts._pdf_bytes", "exec"), ns)
_pdf_bytes = ns["_pdf_bytes"]

from PIL import Image, ImageDraw
im = Image.new("RGBA", (716, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
pts = [(60, 200), (110, 90), (150, 210), (190, 110), (240, 200), (300, 150), (360, 190), (430, 120), (500, 200), (640, 170)]
d.line(pts, fill=(30, 28, 26, 255), width=5, joint="curve")
buf = io.BytesIO(); im.save(buf, "PNG"); sig = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()
print("signature PNG bytes", len(buf.getvalue()))

doc = {"_id": "ts-c9-verdict-doc", "name": "Site safety agreement", "content": "1. TS_ wording — the crew member follows the site rules.\n2. TS_ wording — tools are cleaned at the end of each shift.\nSigned: TS_ Crew One on 29 Nov 2026",
       "signed_at": "2026-11-28T22:15:00", "signature_type": "drawn", "signed_ip": "203.0.113.7", "countersigned_by": "TS_ Alpha Owner", "countersigned_at": "2026-11-28T23:00:00", "template_version": 3}
biz = {"name": "TS_ Alpha Painting", "abn": "", "address": "", "owner": "TS_ Alpha Owner", "email": "", "profile": {}}
emp = {"name": "TS_ Crew One"}
drawn = _pdf_bytes(doc, emp, biz, "Australia/Melbourne", sig)
typed = _pdf_bytes({**doc, "signature_type": "typed"}, emp, biz, "Australia/Melbourne")
four = _pdf_bytes(doc, emp, biz, "Australia/Melbourne")
locked = pdf_service.locked_copy(drawn)
import pypdfium2
def shot(pdf, name):
    p = pypdfium2.PdfDocument(pdf); page = p[0]
    img = page.render(scale=2).to_pil().convert("RGB"); img.save(f"{OUT}/{name}.png")
    txt = page.get_textpage().get_text_range()
    print(name, "bytes", len(pdf), "pages", len(p), "page px", img.size, "text chars", len(txt))
    return txt
t1 = shot(drawn, "c9v_drawn"); t2 = shot(typed, "c9v_typed"); t3 = shot(locked, "c9v_locked")
print("drawn text has 'Signed (drawn in the crew app)':", "Signed (drawn in the crew app)" in t1)
print("typed text has 'Signed (typed in the crew app)':", "Signed (typed in the crew app)" in t2)
print("four-arg call ok:", four[:4] == b"%PDF", "| locked copy has no text:", t3.strip() == "")
