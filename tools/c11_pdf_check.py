"""C11 check: the same small drawing printed by the live _pdf_bytes (main e009140) as it is today, and after _trim_sig."""
import ast, sys, types, html
from datetime import UTC, datetime
REPO, OUT = sys.argv[1], sys.argv[2]
sys.path.insert(0, REPO + "/backend"); sys.path.insert(0, OUT)
dbm = types.ModuleType("database"); dbm.db = None; sys.modules["database"] = dbm
blobs = types.ModuleType("services.blobs"); blobs.inline_blob_urls_sync = lambda s: s
import services
sys.modules["services.blobs"] = blobs; services.blobs = blobs
from services import pdf as pdf_service
from trim_sig import _trim_sig
src = open(REPO + "/backend/routes/contracts.py").read()
fn = next(n for n in ast.parse(src).body if isinstance(n, ast.FunctionDef) and n.name == "_pdf_bytes")
ns = {"html": html, "datetime": datetime, "UTC": UTC}; exec(compile(ast.Module(body=[fn], type_ignores=[]), "c", "exec"), ns)
small = open(OUT + "/sig_small.b64").read()
doc = {"_id": "ts-c11-doc", "name": "Site safety agreement", "content": "1. TS_ wording.\nSigned: TS_ Crew One on 29 Nov 2026", "signed_at": "2026-11-28T22:15:00", "signature_type": "drawn",
       "signed_ip": "203.0.113.7", "countersigned_by": "TS_ Alpha Owner", "countersigned_at": "2026-11-28T23:00:00", "template_version": 3}
biz = {"name": "TS_ Alpha Painting", "abn": "", "address": "", "owner": "", "email": "", "profile": {}}
import pypdfium2
for name, sig in (("c11_before", small), ("c11_after", _trim_sig(small))):
    pdf = ns["_pdf_bytes"](doc, {"name": "TS_ Crew One"}, biz, "Australia/Melbourne", "data:image/png;base64," + sig)
    img = pypdfium2.PdfDocument(pdf)[0].render(scale=2).to_pil().convert("RGB"); w, h = img.size
    img.crop((0, int(h * 0.13), int(w * 0.62), int(h * 0.36))).save(f"{OUT}/{name}.png"); print(name, "ok")
