"""Renders the app's REAL quote-PDF HTML (services/pdf.py) three ways:
   today.html        — today: the quote with the presentation at the back and bank details under Payment terms
   quote.html        — proposed quote PDF: no presentation section, no bank details (as the round just sent), heading "Payment terms"
   presentation.html — proposed presentation PDF: the same presentation pages on their own, with one small "whose it is" line on page 1
weasyprint, motor and the database are stubbed; _render is patched to return the HTML. Chromium prints it (topdf.js)."""
import stubs, sys, re
import services.pdf as P
from sample import ESTIMATE, BUSINESS
P._render = lambda body, accent: f"<!doctype html><html><head><meta charset='utf-8'><style>{P._css(accent)}</style></head><body>{body}</body></html>"
P._blobs.inline_blob_urls_sync = lambda s: s
out = sys.argv[1]

# 1) today
open(f"{out}/today.html", "w").write(P.render_estimate_pdf(dict(ESTIMATE), dict(BUSINESS)))

# 2) proposed quote: the presentation section off; Payment terms without the bank block (the round just sent)
_orig_pb = P._payment_bank
def _payment_terms_only(estimate, business):
    html = _orig_pb(estimate, {**business, "bank_details": {}})
    return html.replace("Payment terms &amp; details", "Payment terms").replace("Payment terms & details", "Payment terms")
P._payment_bank = _payment_terms_only
est = {**ESTIMATE, "presentation_enabled": False}
biz = {**BUSINESS, "pdf_layout": {"estimate": [{"id": s, "enabled": s != "presentation"} for s in P.ESTIMATE_SECTION_ORDER]}}
q = P.render_estimate_pdf(est, biz)
body = q.split("<body>", 1)[1]
assert "pres-page" not in body and "000-000" not in body and "BANK DETAILS" not in body, "quote still has presentation or bank details"
open(f"{out}/quote.html", "w").write(q)

# 3) proposed presentation file: the same _presentation_showcase output, on its own, with one "whose it is" line on page 1
pres = P._presentation_showcase(dict(ESTIMATE), dict(BUSINESS))
assert pres, "no presentation rendered"
b, c, n = (P._esc(BUSINESS["business_name"]), P._esc(ESTIMATE["clientName"]), P._esc(ESTIMATE["estimate_number"]))
whose = (f"<div class='pres-whose new'><b>{b}</b><span>Presentation for {c} · with quote {n}</span></div>")
pres = pres.replace("<div class='pres-page'>", "<div class='pres-page first'>" + whose, 1)
extra = """
.pres-page.first { page-break-before: auto; }
.pres-whose { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding-bottom: 8px; margin-bottom: 12px; border-bottom: 1px solid #E5E7EB; }
.pres-whose b { font-family: Georgia, 'DejaVu Serif', serif; font-size: 14px; }
.pres-whose span { font-size: 9.5px; color: #6B7280; }
.new { outline: 1.5px dashed #D9A400; outline-offset: 3px; }
"""
accent = BUSINESS.get("pdf_accent_color") or P.BRAND_ACCENT
doc = f"<!doctype html><html><head><meta charset='utf-8'><style>{P._css(accent)}{extra}</style></head><body>{pres}</body></html>"
open(f"{out}/presentation.html", "w").write(doc)
print("ok", len(q), len(doc))
