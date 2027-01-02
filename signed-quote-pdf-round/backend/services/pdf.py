"""PDF rendering for Estimates and Invoices (WeasyPrint, HTML→PDF).

Estimate template — editorial "trade services" quote layout with
brand-aligned deep navy (#1B3A6F) as the dominant colour + fixed
highlight yellow (#FFD93D) as the pop:

  · Full-bleed navy hero banner with angled clip-path bottom
  · Section numbering "01 / 02 / 03 …" magazine style
  · Unified Cost Breakdown table with Labour / Materials group headers
    and alternating row stripes
  · Product cards with yellow top border
  · Right-aligned totals with a dark navy Total bar
  · Two-column Terms & Conditions
  · Vertical milestone timeline + a dark navy Bank Details box
    (white text, yellow labels)
  · Full-bleed navy footer banner
  · Optional presentation showcase (opt-in via `presentation_enabled`)
    with Recent Work gallery, two Google Drive folder tiles, and a
    Google Reviews block

Public entry points:
    render_estimate_pdf(estimate: dict, business_profile: dict) -> bytes
    render_invoice_pdf(invoice: dict, business_profile: dict) -> bytes
"""
from __future__ import annotations

import json
import logging
import os
import html
import re
from contextvars import ContextVar
from datetime import UTC, datetime, timedelta
from typing import Any

from weasyprint import HTML, default_url_fetcher  # noqa: I001

from services import blobs as _blobs  # Round 85 §2 — logo/signature files inlined at render time
from services import terms_parse
from services.about_us import about_parts
from services.fmt import fmt_date as _fmt_date
from services.fmt import money as _money
from services.invoice_lines import method_label

# ─── Helpers ──────────────────────────────────────────────────────────────

SECONDARY = "#FFD93D"           # Josh brand highlight yellow — Q pill / card top borders / final milestone
INK = "#14231f"                 # primary text
MUTED = "#5b6b66"               # body muted
FAINT = "#8a978f"               # captions / meta
CARD_BG = "#fbf9f6"             # product-card cream
ALT_ROW = "#f7faf8"             # alternating row tint
TABLE_HEAD = "#f4f7f5"          # section header rows (Labour / Materials)


def fmt_start(v: Any) -> str:
    """Round 40 §2.11 — an ISO start date prints as "Mon 12 Oct 2026"; "On acceptance" and legacy free text print as-is."""
    s = str(v or "").strip()
    if re.match(r"^\d{4}-\d{2}-\d{2}", s):
        try:
            d = datetime.fromisoformat(s[:10])
            return f"{d.strftime('%a')} {d.day} {d.strftime('%b %Y')}"
        except ValueError:
            return s
    return s



def _esc(v: Any) -> str:
    return html.escape(str(v)) if v is not None else ""


def _valid_until(created_at: Any, validity_days: int) -> str:
    try:
        d = datetime.fromisoformat(str(created_at))
    except (TypeError, ValueError):
        d = datetime.now(UTC)
    return _fmt_date(d + timedelta(days=int(validity_days or 30)))


def _rgba(hex_color: str, alpha: float) -> str:
    h = hex_color.lstrip("#")
    if len(h) != 6:
        return f"rgba(27,58,111,{alpha})"
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    return f"rgba({r},{g},{b},{alpha})"


def _lighten(hex_color: str, amount: float = 0.65) -> str:
    """Return a lightened tint of `hex_color` — used for the mint-on-hero
    subtitle text so it stays legible on any custom accent color."""
    h = hex_color.lstrip("#")
    if len(h) != 6:
        return "#C6D9F0"
    r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
    r = int(r + (255 - r) * amount)
    g = int(g + (255 - g) * amount)
    b = int(b + (255 - b) * amount)
    return f"#{r:02x}{g:02x}{b:02x}"


DEFAULT_MILESTONES = [
    {"label": "Deposit — on acceptance", "pct": 20},
    {"label": "Progress — midpoint of works", "pct": 40},
    {"label": "Final — on completion", "pct": 40},
]



# ─── CSS ──────────────────────────────────────────────────────────────────

# ─── Design: mirrors frontend/components/estimate/ClientQuotePreview.tsx ─────────
# (white paper, serif business name, big accent "QUOTE", ABOUT US + stat tiles, PREPARED FOR /
#  JOB DETAILS cards, LABOUR / MATERIALS tables, tinted TOTAL band, 2-col TERMS, PAYMENT & BANK,
#  centred thank-you). Section order/visibility comes from Settings → PDF & Brand Design.
BRAND_ACCENT = "#4B3E86"          # default accent = app brand purple (matches the on-screen preview)
PAPER_INK = "#1F1B2E"
PAPER_MUTED = "#6B6479"
PAPER_RULE = "#E4DED2"
PAPER_SOFT = "#F5F2EB"


def _css(accent: str) -> str:
    return f"""
@page {{ size: A4; margin: 16mm 16mm 18mm 16mm; }}
* {{ box-sizing: border-box; }}
body {{ font-family: 'Helvetica', 'Arial', sans-serif; color: {PAPER_INK}; font-size: 10.5px; line-height: 1.45; }}
.mono {{ font-family: 'DejaVu Sans Mono', 'Courier New', monospace; }}
.tag {{ color: {PAPER_MUTED}; font-size: 8.5px; font-weight: 800; letter-spacing: 1.4px; text-transform: uppercase; }}
.section {{ margin-bottom: 22px; }}
.avoid {{ page-break-inside: avoid; }}

/* Header */
.hdr {{ display: flex; justify-content: space-between; align-items: flex-start; gap: 20px; padding-bottom: 18px; border-bottom: 1px solid {PAPER_RULE}; margin-bottom: 22px; }}
.hdr .logo {{ max-width: 140px; max-height: 44px; margin-bottom: 8px; display: block; }}
.hdr h1 {{ margin: 0; font-family: Georgia, 'DejaVu Serif', serif; font-size: 20px; font-weight: 700; letter-spacing: -0.3px; color: {PAPER_INK}; }}
.hdr .bl {{ color: {PAPER_MUTED}; font-size: 10px; margin: 1px 0 0; }}
.hdr .doc {{ text-align: right; }}
.hdr .title {{ margin: 0 0 4px; font-family: Georgia, 'DejaVu Serif', serif; font-size: 30px; font-weight: 700; letter-spacing: -1px; line-height: 1; color: {accent}; }}
.hdr .kv {{ font-size: 10px; color: {PAPER_MUTED}; margin-top: 3px; }}
.hdr .kv b {{ color: {PAPER_INK}; font-weight: 700; }}
.hdr .kv span {{ color: {PAPER_INK}; font-family: 'DejaVu Sans Mono', monospace; margin-left: 6px; }}
.pill {{ display: inline-block; margin-top: 7px; padding: 2px 9px; border-radius: 100px; font-size: 8.5px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; background: #f0f0f0; color: #444; }}
.pill.sent {{ background: #DBEAFE; color: #1E40AF; }} .pill.viewed {{ background: #FEF3C7; color: #92400E; }}
.pill.accepted {{ background: #DCFCE7; color: #166534; }} .pill.declined {{ background: #FEE2E2; color: #991B1B; }} .pill.on_hold {{ background: #F3E8FF; color: #6B21A8; }}

/* About us */
.about {{ display: flex; gap: 18px; }}
.about .blurb {{ flex: 1.35; }}
.about .blurb p {{ margin: 6px 0 0; color: #1f2937; font-size: 10.5px; line-height: 1.5; }}
.stats {{ flex: 1; display: flex; flex-wrap: wrap; gap: 8px; align-content: flex-start; }}
.stat {{ width: calc(50% - 4px); background: {PAPER_SOFT}; border-radius: 6px; padding: 10px 12px; }}
.stat b {{ display: block; font-size: 12.5px; font-weight: 800; color: {PAPER_INK}; }}
.stat span {{ display: block; color: {PAPER_MUTED}; font-size: 9px; margin-top: 2px; }}

/* Prepared for / Job details */
.info {{ display: flex; gap: 12px; }}
.card {{ flex: 1; padding: 14px 14px; border-radius: 8px; }}
.card.bordered {{ border: 1px solid {PAPER_RULE}; }}
.card.soft {{ background: {PAPER_SOFT}; }}
.card .name {{ font-size: 12px; font-weight: 800; margin-top: 4px; }}
.card .line {{ color: #374151; font-size: 10.5px; margin-top: 2px; }}
.card .kv {{ display: flex; gap: 8px; margin-top: 4px; font-size: 10.5px; }}
.card .kv .k {{ min-width: 78px; color: {PAPER_MUTED}; font-weight: 700; }}
.card .kv .v {{ color: {PAPER_INK}; flex: 1; }}

/* Pricing tables */
.tbl-title {{ padding: 5px 0; border-bottom: 2px solid {accent}; margin-top: 12px; font-size: 10px; font-weight: 800; letter-spacing: 1.4px; }}
table.items {{ width: 100%; border-collapse: collapse; }}
table.items th {{ padding: 10px 0; border-bottom: 1px solid {PAPER_RULE}; color: {PAPER_MUTED}; font-size: 8px; font-weight: 700; letter-spacing: .8px; text-align: left; }}
table.items td {{ padding: 10px 0; border-bottom: 1px solid #f1f5f9; vertical-align: top; font-size: 10.5px; color: #1f2937; }}
table.items tr:last-child td {{ border-bottom: 0; }}
table.items .c {{ text-align: center; }}
table.items .r {{ text-align: right; font-family: 'DejaVu Sans Mono', monospace; font-weight: 600; color: {PAPER_INK}; }}
table.items td.nm {{ font-weight: 600; }}
table.items .sub {{ display: block; color: {PAPER_MUTED}; font-size: 9.5px; font-weight: 400; margin-top: 1px; white-space: pre-line; }}
table.items td.indent {{ padding-left: 18px; color: {PAPER_MUTED}; }}
.opt {{ display: inline-block; margin-left: 6px; padding: 1px 5px; border: 1px solid #D8D3C7; border-radius: 4px; font-size: 7.5px; font-weight: 700; letter-spacing: .8px; text-transform: uppercase; color: {PAPER_MUTED}; vertical-align: 1px; }}
.opt.added {{ color: {accent}; border-color: {_rgba(accent, 0.45)}; }}
table.items tr.optrow td.r {{ color: {PAPER_MUTED}; font-weight: 400; white-space: nowrap; }}

/* Products */
.pgrid {{ display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }}
.pc {{ width: calc(33.33% - 6px); background: {PAPER_SOFT}; border-radius: 8px; padding: 10px 12px; border-left: 3px solid {accent}; }}
.pc .n {{ margin: 0; font-size: 11px; font-weight: 800; }}
.pc .m {{ color: {PAPER_MUTED}; font-size: 9px; margin-top: 3px; }}
.pc .c {{ color: {accent}; font-size: 9.5px; font-weight: 700; margin-top: 3px; }}
.pc .d {{ color: #374151; font-size: 9.5px; margin-top: 5px; line-height: 1.4; }}

/* Hazard disclosures */
.hz {{ border: 1px solid #EFCDC1; background: #FDF7F5; border-radius: 8px; padding: 12px 14px; margin-top: 8px; }}
.hz .tag {{ color: #B4472A; }}
.hz .item {{ padding: 6px 0; border-bottom: 1px solid #EFCDC1; }}
.hz .item:last-of-type {{ border-bottom: 0; }}
.hz .mode {{ margin-left: 6px; color: #B4472A; font-size: 8.5px; font-weight: 800; letter-spacing: .5px; text-transform: uppercase; }}
.hz .txt {{ color: {PAPER_MUTED}; font-size: 9.5px; margin-top: 3px; line-height: 1.5; }}

/* Totals */
.totals {{ margin-left: auto; width: 62%; }}
.totals .row {{ display: flex; justify-content: space-between; padding: 6px 12px; border-bottom: 1px solid {PAPER_RULE}; font-size: 10.5px; color: {PAPER_MUTED}; }}
.totals .row .v {{ color: {PAPER_INK}; font-weight: 600; font-family: 'DejaVu Sans Mono', monospace; }}
.totals .row.incl {{ font-size: 9.5px; border-bottom: none; padding-top: 4px; }}
.totals .row.incl .v {{ font-weight: 500; color: {PAPER_MUTED}; }}
.totals .grand {{ display: flex; justify-content: space-between; align-items: center; margin-top: 8px; padding: 11px 14px; border-radius: 8px; background: {_rgba(accent, 0.10)}; }}
.totals .optsum {{ margin-top: 8px; border: 1px dashed {PAPER_RULE}; border-radius: 8px; }}
.totals .optsum .row:last-child {{ border-bottom: none; }}
.totals .grand .l {{ color: {accent}; font-size: 11px; font-weight: 800; letter-spacing: .4px; text-transform: uppercase; }}
.totals .grand .v {{ color: {accent}; font-size: 17px; font-weight: 800; font-family: 'DejaVu Sans Mono', monospace; }}

/* Payment terms beside the totals, one box */
.moneybox {{ display: flex; border: 1px solid {PAPER_RULE}; border-radius: 8px; }}
.mb-pay {{ flex: 1; padding: 12px 14px; border-right: 1px solid {PAPER_RULE}; }}
.mb-pay .ms:last-child {{ border-bottom: 0; }}
.mb-tot {{ flex: 1.2; padding: 12px 14px; }}
.moneybox .totals {{ width: 100%; margin-left: 0; }}
table.items tr.areanote td {{ padding: 2px 0 10px; }}
table.items tr.area {{ break-after: avoid; page-break-after: avoid; }}
table.items tr.areanote {{ break-inside: avoid; break-before: avoid; page-break-before: avoid; }}

/* Terms */
.terms {{ column-count: 2; column-gap: 16px; margin-top: 8px; }}
.term {{ break-inside: avoid; margin-bottom: 8px; }}
.term .t {{ display: block; font-size: 10px; font-weight: 800; }}
.term .d {{ display: block; color: #374151; font-size: 9.5px; margin-top: 2px; line-height: 1.45; }}

/* Payment & bank */
.paybank {{ display: flex; gap: 14px; margin-top: 4px; }}
.pay {{ flex: 1.15; }}
.pay .intro {{ color: #374151; font-size: 10.5px; margin: 8px 0; line-height: 1.5; }}
.ms {{ display: flex; justify-content: space-between; padding: 7px 0; border-bottom: 1px solid {PAPER_RULE}; font-size: 10.5px; }}
.ms .l {{ font-weight: 700; }}
.ms .p {{ color: {accent}; font-weight: 800; font-family: 'DejaVu Sans Mono', monospace; }}
.bank {{ flex: 1; background: {PAPER_SOFT}; border-radius: 8px; overflow: hidden; align-self: flex-start; }}
.bank .hd {{ background: {accent}; color: #fff; padding: 7px 14px; font-size: 8.5px; font-weight: 800; letter-spacing: 1.2px; }}
.bank .rows {{ padding: 12px 14px; }}
.bank .row {{ display: flex; padding: 3px 0; font-size: 10.5px; }}
.bank .row .k {{ min-width: 90px; color: {accent}; font-weight: 800; }}

/* Footer */
.thanks {{ margin-top: 28px; padding-top: 12px; border-top: 1px solid {PAPER_RULE}; text-align: center; }}
.thanks .big {{ font-family: Georgia, 'DejaVu Serif', serif; font-size: 14.5px; font-weight: 700; }}
.thanks .sub {{ color: {PAPER_MUTED}; font-size: 10.5px; margin-top: 4px; }}
/* Item 7 (Jan 2027) — Signed and accepted: the client's signature, and the owner's saved one beside it */
.signed .sg {{ display: flex; gap: 36px; margin-top: 10px; }}
.signed .sgc {{ width: 240px; }}
.signed .sgi {{ height: 64px; display: flex; align-items: flex-end; border-bottom: 1px solid {PAPER_INK}; padding-bottom: 4px; }}
.signed .sgi img {{ max-height: 58px; max-width: 220px; }}
.signed .sgn {{ font-size: 11px; font-weight: 700; margin-top: 5px; }}
.signed .sgm {{ color: {PAPER_MUTED}; font-size: 9.5px; margin-top: 1px; }}
.signed .sgt {{ color: {PAPER_MUTED}; font-size: 9.5px; margin: 10px 0 0; }}

/* Presentation showcase (content from Settings → Presentation) */
.pres-block {{ margin-top: 8px; }}
.pres-intro, .lede {{ color: #374151; font-size: 10.5px; line-height: 1.5; margin: 6px 0 0; }}
.gallery-grid {{ display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }}
.gallery-grid img {{ width: calc(33.33% - 4px); height: 92px; object-fit: cover; border-radius: 6px; }}
.drive-row {{ display: flex; gap: 10px; margin-top: 10px; }}
.drive-tile {{ flex: 1; display: flex; align-items: center; gap: 10px; background: {PAPER_SOFT}; border-radius: 6px; padding: 12px 14px; border-left: 3px solid #E8B923; }}
.drive-tile .icon {{ font-size: 16px; }} .drive-tile .label {{ font-size: 11px; font-weight: 800; }} .drive-tile .s {{ color: {PAPER_MUTED}; font-size: 9.5px; }}
.pres-page {{ page-break-before: always; }}
.pres-tag {{ font-size: 9px; letter-spacing: 1px; text-transform: uppercase; color: {PAPER_MUTED}; margin-bottom: 4px; }}
.pres-title {{ font-size: 22px; font-weight: 800; margin: 0 0 10px; }}
.pres-hero {{ height: 118mm; border-radius: 6px; overflow: hidden; background: {PAPER_SOFT}; position: relative; }}
.pres-grid {{ display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }}
.pres-cell {{ width: calc(50% - 3px); height: 52mm; border-radius: 5px; overflow: hidden; background: {PAPER_SOFT}; position: relative; }}
.pres-wide-row {{ display: flex; gap: 6px; margin-top: 10px; }}
.pres-wide {{ flex: 1; height: 44mm; border-radius: 5px; overflow: hidden; background: {PAPER_SOFT}; position: relative; }}
.pres-hero img, .pres-cell img, .pres-wide img {{ width: 100%; height: 100%; object-fit: cover; display: block; }}
.pres-block .cap {{ position: absolute; left: 6px; bottom: 5px; font-size: 8.5px; color: #fff; background: rgba(0,0,0,.42); padding: 2px 6px; border-radius: 4px; }}
.pres-story {{ font-size: 10.5px; line-height: 1.6; color: {PAPER_INK}; max-width: 150mm; margin: 0 0 10px; }}
.pres-note {{ background: {PAPER_SOFT}; border-left: 3px solid {accent}; border-radius: 6px; padding: 12px 14px; margin: 0 0 12px; }}
.pres-note b {{ font-size: 13px; display: block; margin-bottom: 4px; }} .pres-note p {{ margin: 0; font-size: 10.5px; line-height: 1.6; color: {PAPER_INK}; white-space: pre-line; }}
.rcards {{ display: flex; gap: 8px; margin: 0 0 12px; }}
.rcard {{ flex: 1; display: flex; align-items: center; gap: 10px; border: 1px solid {PAPER_RULE}; border-radius: 6px; padding: 10px 12px; color: {PAPER_INK}; text-decoration: none; }}
.rcard .mark {{ width: 26px; height: 26px; border-radius: 6px; color: #fff; font-weight: 800; font-size: 12px; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }}
.rcard .rating {{ font-size: 13px; font-weight: 800; }} .rcard .stars {{ color: #E8B923; letter-spacing: 1px; font-size: 10px; }} .rcard .count {{ color: {PAPER_MUTED}; font-size: 9px; }}
.pres-grid + .pres-title, .pres-hero + .pres-title {{ margin-top: 10px; }}
.pres-hero {{ margin-bottom: 10px; }} .pres-grid, .pres-wide-row {{ margin-bottom: 12px; }}
.reviews {{ margin-top: 14px; padding: 14px; border: 1px solid {PAPER_RULE}; border-radius: 6px; }}
.reviews .hd {{ display: flex; justify-content: space-between; align-items: flex-start; }}
.reviews .rating {{ font-size: 19px; font-weight: 800; }} .reviews .stars {{ color: #E8B923; letter-spacing: 2px; font-size: 13px; }}
.reviews .count {{ color: {PAPER_MUTED}; font-size: 9.5px; }} .reviews .n {{ color: {PAPER_MUTED}; font-size: 9.5px; }}
.reviews .rlink {{ color: {accent}; font-weight: 800; font-size: 11px; margin-top: 10px; display: block; }}
"""


def _pdf_url_fetcher(url: str, *args: Any, **kwargs: Any) -> dict[str, Any]:
    """What the PDF renderer may load: inline `data:` images, and public http(s) addresses through the safe path (size and time capped).
    Anything else — an internal address, a file, a failed fetch — is refused, and prints as no image."""
    if url[:5].lower() == "data:":
        return default_url_fetcher(url)
    from services import safe_fetch
    try:
        body, mime = safe_fetch.safe_get_sync(url)
    except Exception as e:  # noqa: BLE001 — never the PDF's failure
        logging.getLogger("pdf").warning("pdf: an image address was not loaded (%s)", type(e).__name__)
        raise ValueError("address not loaded") from None
    return {"string": body, "mime_type": mime or "application/octet-stream"}


def _html(doc: str) -> HTML:
    """Every PDF is built here: the app's own blob addresses become inline images, and every other address goes through `_pdf_url_fetcher`."""
    return HTML(string=_blobs.inline_blob_urls_sync(doc), url_fetcher=_pdf_url_fetcher)

def _render(html_body: str, accent: str, extra_css: str = '') -> bytes:
    doc = f"""<!doctype html><html><head><meta charset='utf-8'>
<style>{_css(accent)}{extra_css}</style></head><body>{html_body}</body></html>"""
    return _html(doc).write_pdf()


_CREW_CSS = """@page{size:344px 760px;margin:16px 14px 18px}
.info,.about{flex-direction:column;gap:10px}
.card,.stats,.about .blurb{width:100%;flex:none}
.terms{column-count:1}
.stat{padding:8px 10px}
.card .kv .k{min-width:86px}
table.items tr{break-inside:avoid}
table.items td,table.items th{padding-top:8px;padding-bottom:8px}
table.items td+td,table.items th+th{padding-left:8px}
table.items tr.area td{padding-top:12px!important}
.hdr{gap:12px;padding-bottom:12px;margin-bottom:16px}
.hdr .title{font-size:25px}
.hdr h1{font-size:19px}
.section{margin-bottom:16px}
.thanks{margin-top:14px}
.thanks .big{font-size:13px}"""
_CREW: ContextVar[bool] = ContextVar('pdf_crew', default=False)  # the crew's copy: no money, no client phone or email


# ─── Sections ─────────────────────────────────────────────────────────────

def _hero(business: dict[str, Any], doc_number: str, created_at: Any, valid_until: str, status: str | None, reference: str | None = None, revised_at: Any = None) -> str:
    bname = _esc(business.get("business_name") or "Painting Contractor")
    bits = [b for b in [business.get("abn") and f"ABN {business['abn']}", business.get("address"), business.get("phone"), business.get("email")] if b]
    lines = "".join(f"<p class='bl'>{_esc(b)}</p>" for b in bits)
    logo = f"<img class='logo' src='{_esc(business['logo_url'])}'/>" if business.get("logo_url") else ""
    pill = f"<div><span class='pill {_esc(status)}'>{_esc(str(status).replace('_', ' '))}</span></div>" if status else ""
    return f"""
    <div class='hdr'>
      <div>{logo}<h1>{bname}</h1>{lines}</div>
      <div class='doc'>
        <p class='title'>{"REVISED ESTIMATE" if revised_at else "ESTIMATE"}</p>
        <div class='kv'><b>Estimate #</b><span>{_esc(doc_number)}</span></div>
        {f"<div class='kv'><b>Revised</b><span>{_esc(_fmt_date(revised_at))}</span></div>" if revised_at else ""}
        {f"<div class='kv'><b>Ref</b><span>{_esc(reference)}</span></div>" if reference else ""}
        <div class='kv'><b>Date issued</b><span>{_fmt_date(created_at)}</span></div>
        <div class='kv'><b>Valid until</b><span>{_esc(valid_until)}</span></div>
        {pill}
      </div>
    </div>"""


def _section_hdr(num: str, title: str) -> str:
    # Numbering retired — the approved design uses small uppercase tags only.
    return f"<div class='tag'>{_esc(title)}</div>"


def _about_us(business: dict[str, Any]) -> str:
    """Fix Round K B-084 — only what the business typed; nothing typed, no section (no sample blurb, no sample stats)."""
    blurb, stats = about_parts(business)
    if not blurb and not stats:
        return ""
    tiles = "".join(f"<div class='stat'><b>{_esc(s['value'])}</b><span>{_esc(s['label'])}</span></div>" for s in stats)
    blurb_p = f"<p>{_esc(blurb)}</p>" if blurb else ""
    stats_div = f"<div class='stats'>{tiles}</div>" if stats else ""
    return f"""
    <div class='section avoid about'>
      <div class='blurb'>{_section_hdr('', 'About us')}{blurb_p}</div>
      {stats_div}
    </div>"""


def _client_job(estimate: dict[str, Any]) -> str:
    client_name = _esc(estimate.get("clientName") or "—")
    lines = "".join(f"<div class='line'>{_esc(estimate[k])}</div>" for k in (("clientAddress",) if _CREW.get() else ("clientAddress", "clientPhone", "clientEmail")) if estimate.get(k))
    ja = estimate.get("jobAddressDetails") or {}
    site = ", ".join(x for x in [ja.get("address"), " ".join(y for y in [ja.get("suburb"), ja.get("state"), ja.get("postcode")] if y)] if x) or estimate.get("clientAddress") or ""
    kv = lambda k, v: f"<div class='kv'><span class='k'>{k}</span><span class='v'>{_esc(v)}</span></div>" if v else ""
    job = kv('Site', site) + kv('Est. duration', estimate.get("est_duration")) + kv('Start', fmt_start(estimate.get("start_date")))  # Round 68 E7 — no scope line
    return f"""
    <div class='section avoid info'>
      <div class='card bordered'>{_section_hdr('', 'Prepared for')}<div class='name'>{client_name}</div>{lines}</div>
      {"<div class='card soft'>" + _section_hdr('', 'Job details') + job + "</div>" if job else ""}
    </div>"""  # Fix Round I §15 — no empty Job details card; Prepared for takes the row


def _rows(estimate: dict[str, Any]) -> list[dict[str, Any]]:
    from .estimate_lines import flatten_estimate_lines
    if estimate.get("_client_rows") is not None:
        return estimate["_client_rows"]
    return flatten_estimate_lines(estimate, estimate.get("_products_map") or {})


def _split_labour_materials(estimate: dict[str, Any]) -> tuple:
    """Labour / materials split strictly by row `kind`; an optional row stays in its place, chosen or not."""
    rows = _rows(estimate)
    return [r for r in rows if r.get("kind") != "material"], [r for r in rows if r.get("kind") == "material"]


def _area_heading(r: dict[str, Any]) -> str:
    dims = f"<span class='sub' style='margin-left:8px;font-weight:400;'>{_esc(r.get('area_dims'))}</span>" if r.get("area_dims") else ""
    return f"<tr class='area'><td class='nm' colspan='{2 if _CREW.get() else 4}' style='font-weight:700;padding-top:18px;'>{_esc(r.get('area_name'))}{dims}</td><td class='r' style='padding-top:18px;'></td></tr>"  # Fix Round I §14 — the area is a heading; the money sits on the lines


def _area_note_row(r: dict[str, Any]) -> str:
    """Client view round — a room's note sits under its lines, in its own light box; line breaks kept."""
    if not r.get("area_note"):
        return ""
    return f"<tr class='areanote'><td colspan='{3 if _CREW.get() else 5}'><div style='background:{PAPER_SOFT};border-radius:6px;padding:8px 10px;'><div class='tag'>Note</div><div style='font-size:10px;color:#374151;margin-top:3px;line-height:1.45;white-space:pre-line;'>{_esc(r.get('area_note'))}</div></div></td></tr>"


def _grouped_labour(rows: list[dict[str, Any]], note_zones: list[dict[str, Any]] | None = None) -> str:
    """Zone headings with their lines, then the zone's note; a zone that has only a note (Fix Round K B-065) prints its heading and note in its place."""
    pending = sorted(note_zones or [], key=lambda z: z.get("area_order", 10_000))
    out, seen, last = [], set(), None
    for r in rows:
        key = r.get("area_id") or "__job"
        if key not in seen:
            seen.add(key)
            if last is not None:
                out.append(_area_note_row(last))
            while pending and pending[0].get("area_order", 10_000) < r.get("area_order", 10_000):
                z = pending.pop(0)
                out.append(_area_heading(z) + _area_note_row(z))
            out.append(_area_heading(r))
            last = r
        out.append(_row(r))
    if last is not None:
        out.append(_area_note_row(last))
    out.extend(_area_heading(z) + _area_note_row(z) for z in pending)
    return "".join(out)


def _row(li: dict[str, Any]) -> str:
    name = _esc(li.get("name") or li.get("description") or "Item")
    # Match the on-screen preview: "Area · 2 coats" under the item name.
    sub = _esc(" · ".join(x for x in [li.get("area_name") if not li.get("indent") else None, li.get("notes")] if x))
    qty = li.get("quantity") or li.get("qty") or 1
    try:
        qf = float(qty); qty = f"{qf:g}"
    except (TypeError, ValueError):
        pass
    unit = _esc(li.get("unit") or "job")
    rate = float(li.get("unit_price") or li.get("price") or li.get("rate") or 0)
    total = li.get("total")
    if total is None:
        try: total = float(rate) * float(qty)
        except (TypeError, ValueError): total = 0
    sub_html = f"<span class='sub'>{sub}</span>" if sub else ""
    cls = "nm indent" if li.get("indent") else "nm"
    prefix = "↳ " if li.get("indent") else ""
    opt, added = bool(li.get("optional")), bool(li.get("optional") and li.get("chosen"))  # an optional row prints in its area: grey "+ $" until the client chooses it
    tag = "<span class='opt added'>Optional · added</span>" if added else f"<span class='opt'>Optional{' · not chosen' if _CREW.get() else ''}</span>" if opt else ""
    tr = "<tr class='optrow'>" if opt and not added else "<tr>"
    if _CREW.get():
        return f"{tr}<td class='{cls}'>{prefix}{name}{tag}{sub_html}</td><td class='c'>{_esc(qty)}</td><td class='c'>{unit}</td></tr>"
    return (f"{tr}<td class='{cls}'>{prefix}{name}{tag}{sub_html}</td>"
            f"<td class='c'>{_esc(qty)}</td><td class='c'>{unit}</td>"
            f"<td class='r'>{_money(rate)}</td><td class='r'>{'+ ' if opt and not added else ''}{_money(total)}</td></tr>")


def _open_options(estimate: dict[str, Any]) -> list[dict[str, Any]]:
    """The optional rows the client has not chosen."""
    return [r for r in _rows(estimate) if r.get("optional") and not r.get("chosen")]


def _items_head() -> str:
    if _CREW.get():
        return "<thead><tr><th style='width:72%'>DESCRIPTION</th><th class='c' style='width:14%'>QTY</th><th class='c' style='width:14%'>UNIT</th></tr></thead>"
    return "<thead><tr><th style='width:46%'>DESCRIPTION</th><th class='c' style='width:10%'>QTY</th><th class='c' style='width:10%'>UNIT</th><th class='r' style='width:16%'>RATE</th><th class='r' style='width:18%'>AMOUNT</th></tr></thead>"


def _table(title: str, rows: list[dict[str, Any]]) -> str:
    if not rows:
        return ""
    return f"""
    <div class='section'>
      <div class='tbl-title'>{_esc(title.upper())}</div>
      <table class='items'>
        {_items_head()}
        <tbody>{''.join(_row(li) for li in rows)}</tbody>
      </table>
    </div>"""


def _cost_breakdown(estimate: dict[str, Any]) -> str:
    labour, materials = _split_labour_materials(estimate)
    from .estimate_lines import note_only_zones
    zones = estimate["_note_zones"] if estimate.get("_note_zones") is not None else note_only_zones(estimate)
    if not labour and not materials and not zones:
        return _table("Scope of work", [{"name": "No line items yet", "quantity": "", "unit": "", "unit_price": 0, "total": 0}])
    head = _items_head()
    lab = f"<div class='section'><div class='tbl-title'>SCOPE OF WORK</div><table class='items'>{head}<tbody>{_grouped_labour(labour, zones)}</tbody></table></div>" if (labour or zones) else ""
    return lab + _table("Materials supplied", materials) + _products_colours(estimate)


def _options_box(estimate: dict[str, Any], inclusive: bool, tax_label: str) -> str:
    """Under the Total, while the quote is not accepted: what the unchosen optional rows add up to, and the total with every one in."""
    rows = _open_options(estimate)
    if not rows or estimate.get("status") == "accepted":
        return ""
    n = len(rows)
    out = (f"<div class='row'><span>Optional items, not included · {n} item{'s' if n != 1 else ''}{'' if inclusive else f' (excl. {tax_label})'}</span>"
           f"<span class='v'>+ {_money(sum(float(r.get('total') or 0) for r in rows))}</span></div>")
    if isinstance(estimate.get("lines"), list):
        from .estimate_lines import compute_estimate
        every = [ln.get("id") for ln in estimate["lines"] if ln.get("optional")]
        all_in = compute_estimate({**estimate, "accepted_options": every})["total"]  # the quote's own sums, with every option chosen
        out += f"<div class='row incl'><span>Total if all are added (incl. {tax_label})</span><span class='v'>{_money(all_in)}</span></div>"
    return f"<div class='optsum'>{out}</div>"


def _products_colours(estimate: dict[str, Any]) -> str:
    from .estimate_lines import products_rows
    prs = products_rows(_rows(estimate))
    if not prs:
        return ""
    body = "".join(f"<tr><td class='nm'>{_esc(' '.join(x for x in [p.get('brand'), p.get('name')] if x))}</td><td>{_esc(p.get('colour') or 'To be confirmed')}</td><td>{_esc(' · '.join(p.get('surfaces') or []))}</td><td>{_esc(', '.join(p.get('areas') or []))}</td></tr>" for p in prs)
    pl = estimate.get("paint_line") if estimate.get("paint_charge") and not _CREW.get() else None  # Round 88 — one line, the amount only; never litres or tins
    paint = f"<div class='sub' style='margin-top:6px;display:flex;justify-content:space-between;'><span>{_esc(pl.get('label'))}</span><span>{_money(pl.get('amount'))}</span></div>" if pl else ""
    return f"""<div class='section'><div class='tbl-title'>PRODUCTS AND COLOURS</div><table class='items'><thead><tr><th>PRODUCT</th><th>COLOUR</th><th>SURFACE</th><th>WHERE</th></tr></thead><tbody>{body}</tbody></table>{paint}</div>"""


def _disclosures(estimate: dict[str, Any], business: dict[str, Any]) -> str:
    """Hazard disclosures — always printed when present (not layout-toggleable)."""
    from .estimate_lines import collect_disclosures
    info = collect_disclosures(estimate)
    rows = info["disclosures"]
    if not rows:
        return ""
    def _where(d: dict[str, Any]) -> str:
        return f"<span class='sub' style='margin-left:8px;color:{PAPER_MUTED};font-weight:400;'>{_esc(d['where'])}</span>" if d.get("where") else ""
    items = "".join(
        f"<div class='item'><div style='font-weight:700;'>{_esc(d['name'])}<span class='mode'>{_esc(d['mode_label'])}</span>{_where(d)}</div>"
        f"<div class='txt'>{_esc(d['text'])}</div></div>"
        for d in rows
    )
    lic = f"<div style='margin-top:10px;font-weight:700;'>Licence No. {_esc(business.get('licence_number'))}</div>" if info["needs_licence"] and business.get("licence_number") else ""
    return f"""
    <div class='section avoid hz'>
      <div class='tag' style='margin-bottom:6px;'>Hazard disclosures</div>
      {items}{lic}
      <div class='txt' style='margin-top:8px;'>Disclosed so it can be accepted in writing. Licensing requirements vary by state and material.</div>
    </div>"""


def _products(estimate: dict[str, Any]) -> str:
    products = list(estimate.get("products") or [])
    if isinstance(estimate.get("lines"), list) or not products:
        return ""
    cards: list[str] = []
    for p in products[:9]:
        meta = _esc(" · ".join(x for x in [p.get("brand"), p.get("pack_size"), p.get("finish")] if x))
        desc = _esc(p.get("description") or p.get("notes") or "")
        colour = _esc((p.get("colour") or "").strip())
        cards.append(f"<div class='pc'><p class='n'>{_esc(p.get('name') or 'Product')}</p>"
                     f"{f'<div class=m>{meta}</div>' if meta else ''}{f'<div class=c>Colour: {colour}</div>' if colour else ''}{f'<div class=d>{desc}</div>' if desc else ''}</div>")
    return f"<div class='section avoid'>{_section_hdr('', 'Products we use')}<div class='pgrid'>{''.join(cards)}</div></div>"


def _variations_crew(estimate: dict[str, Any]) -> str:
    """The crew's copy: what was added and when it was approved, with quantities; never an amount."""
    items = (estimate.get("variation_block") or {}).get("items") or []
    if not items:
        return ""

    def sub(x: Any) -> str:
        return f"<span class='sub'>{_esc(x)}</span>" if x else ""
    rows = "".join(f"<tr><td class='nm'>{_esc(i['title'])}{sub(' · '.join(i.get('lines') or []))}{sub(i.get('about'))}</td><td>{_esc(i.get('area') or 'Whole job')}</td><td style='white-space:nowrap'>{_fmt_date(i.get('approved_at'))}</td></tr>" for i in items)
    return f"<div class='section'><div class='tbl-title'>APPROVED VARIATIONS</div><table class='items'><thead><tr><th style='width:56%'>VARIATION</th><th>AREA</th><th>APPROVED</th></tr></thead><tbody>{rows}</tbody></table></div>"


def _approved_variations(estimate: dict[str, Any]) -> str:
    """After the totals of an Accepted quote: the approved variations and the total with them (`services/quote_variations.public`)."""
    b = estimate.get("variation_block")
    if not b or not b.get("items"):
        return ""
    td = "padding:7px 8px;border-bottom:1px solid #E7E3DA;font-size:10.5px;vertical-align:top"
    th = "padding:6px 8px;border-bottom:1px solid #D8D3C7;font-size:8.5px;letter-spacing:.8px;text-transform:uppercase;color:#6B6660;text-align:left"
    rows = "".join(
        f"<tr><td style='{td}'><b>{_esc(i['title'])}</b>" + (f"<div style='font-size:9px;color:#6B6660;margin-top:2px'>{_esc(' · '.join(i['line_names']))}</div>" if i.get("line_names") else "")
        + f"</td><td style='{td}'>{_esc(i.get('area') or 'Whole job')}</td><td style='{td};white-space:nowrap'>{_fmt_date(i.get('approved_at'))}</td><td style='{td};text-align:right;font-family:DejaVu Sans Mono,monospace;font-weight:600'>{_money(i['price'])}</td></tr>"
        for i in b["items"])
    tl = _esc(b.get("tax_label") or "GST")
    gst = f"<div class='row'><span>{tl} {float(b.get('tax_rate') or 0):g}%</span><span class='v'>{_money(b['gst'])}</span></div>" if b.get("gst_on_top") else ""
    return f"""
    <div class='section avoid'><div style='display:flex;justify-content:space-between;align-items:baseline;border-bottom:2px solid #1E1C1A;padding-bottom:5px;margin-bottom:2px'>
      <span style='font-size:10px;letter-spacing:1.1px;text-transform:uppercase;font-weight:700'>Approved variations</span><span style='font-family:DejaVu Sans Mono,monospace;font-size:11px;font-weight:700'>{_money(b['prices'])}</span></div>
      <table style='width:100%;border-collapse:collapse'><thead><tr><th style='{th}'>Variation</th><th style='{th}'>Area</th><th style='{th}'>Approved</th><th style='{th};text-align:right'>Amount</th></tr></thead><tbody>{rows}</tbody></table>
      <div class='totals' style='margin-top:10px'><div class='row'><span>Variations</span><span class='v'>{_money(b['prices'])}</span></div>{gst}
        <div class='row'><span>Estimate as accepted</span><span class='v'>{_money(b['accepted_total'])}</span></div>
        <div class='grand'><span class='l'>Total with variations</span><span class='v'>{_money(b['total_now'])}</span></div></div></div>"""


def _totals(estimate: dict[str, Any], business: dict[str, Any], beside_terms: bool = False) -> str:
    subtotal = float(estimate.get("subtotal") or estimate.get("totalCost") or 0)
    discount = estimate.get("discount") or {}
    discount_val = 0.0
    if discount.get("enabled"):
        discount_val = subtotal * (float(discount.get("value") or 0) / 100) if discount.get("type") == "percent" else float(discount.get("value") or 0)
    tax = estimate.get("tax") or {}
    tax_rate = float(tax.get("rate") if tax.get("rate") is not None else business.get("tax_rate") or 10)
    tax_label = _esc(tax.get("label") or business.get("tax_label") or "GST")
    tax_enabled = tax.get("enabled") if "enabled" in tax else True
    if tax.get("inclusive") and tax_enabled:  # Round 72 (legacy/sample path; lines-based quotes go through compute_estimate below)
        tax_val = (subtotal - discount_val) * tax_rate / (100 + tax_rate) if tax_rate else 0.0
        grand = subtotal - discount_val
    else:
        tax_val = ((subtotal - discount_val) * (tax_rate / 100)) if tax_enabled else 0.0
        grand = float(estimate.get("totalPrice") or (subtotal - discount_val + tax_val))
    if isinstance(estimate.get("lines"), list):
        from .estimate_lines import compute_estimate
        c = compute_estimate(estimate)
        subtotal, discount_val, tax_val, grand = c["subtotal"], c["discount_amount"], c["tax_amount"], c["total"]
    inclusive = bool(tax.get("inclusive")) and tax_enabled  # Round 72 — GST inside the rates: "Subtotal incl. GST", then the total with "includes GST" under it
    rows = [f"<div class='row'><span>Subtotal{' incl. ' + tax_label if inclusive else ''}</span><span class='v'>{_money(subtotal)}</span></div>"]
    if discount_val > 0:
        pct = f" ({float(discount.get('value') or 0):g}%)" if discount.get("type") == "percent" else ""
        reason = f" · {_esc(discount['reason'])}" if (discount.get("reason") or "").strip() else ""
        rows.append(f"<div class='row'><span>Discount{reason}{pct}</span><span class='v'>-{_money(discount_val)}</span></div>")
    if tax_val > 0 and not inclusive:
        rows.append(f"<div class='row'><span>{tax_label} ({tax_rate:g}%)</span><span class='v'>{_money(tax_val)}</span></div>")
    currency = _esc(business.get("currency") or "AUD")
    label = f"Total (includes {tax_label} {tax_rate:g}% · {_money(tax_val)})" if inclusive else f"Total ({currency})"
    incl_row = f"<div class='row incl'><span>Includes {tax_label} {tax_rate:g}%</span><span class='v'>{_money(tax_val)}</span></div>" if inclusive else ""
    inner = f"""<div class='totals'>{''.join(rows)}
      <div class='grand'><span class='l'>{label}</span><span class='v'>{_money(grand)}</span></div>{incl_row}{_options_box(estimate, inclusive, tax_label)}
    </div>"""
    ms = _milestone_rows(estimate, business) if beside_terms else ""
    if ms:  # Client view round — Payment terms | totals, one box, a line between
        return f"<div class='section avoid moneybox'><div class='mb-pay'>{_section_hdr('', 'Payment terms')}{ms}</div><div class='mb-tot'>{inner}</div></div>"
    return f"""
    <div class='section avoid'>{inner}</div>"""


async def tenant_default_terms(db, admin_id: str, legacy: str = "") -> str:
    """Fix J B-001 — the default template from Quote setup › Terms wins; the legacy single blob is the fallback."""
    tpl = await db.contract_terms_templates.find_one({"owner_admin_id": admin_id, "is_default": True})
    body = (tpl or {}).get("body") or ""
    return body.strip() or (legacy or "")


def own_terms(raw: Any) -> list[dict[str, str]] | None:
    """A quote's own terms saved by the builder's Terms card: a JSON list of {t, d}. None when the text is not that."""
    s = str(raw or "").strip()
    if not s.startswith("["):
        return None
    try:
        rows = json.loads(s)
    except ValueError:
        return None
    if not isinstance(rows, list):
        return None
    return [{"t": str(r.get("t") or "").strip(), "d": str(r.get("d") or "").strip()} for r in rows if isinstance(r, dict) and (r.get("t") or r.get("d"))]


async def quote_terms_profile(db, admin_id: str, estimate: dict[str, Any], business: dict[str, Any]) -> dict[str, Any]:
    """The template chosen for this quote (its own business's only) replaces the default template's text; anything else leaves the profile as it is."""
    tid = estimate.get("terms_template_id")
    if not tid:
        return business
    tpl = await db.contract_terms_templates.find_one({"_id": tid, "owner_admin_id": admin_id})
    body = ((tpl or {}).get("body") or "").strip()
    return {**business, "default_contract_terms": body} if tpl else business


def parse_terms(estimate: dict[str, Any], business: dict[str, Any]) -> list[dict[str, str]]:
    own = own_terms(estimate.get("contract_terms"))
    if own is not None:
        return own
    raw = (estimate.get("contract_terms") or business.get("default_contract_terms") or "").strip()
    parsed: list[dict[str, str]] = terms_parse.parse(raw) if raw else []  # Fix Round K B-064 — a heading line takes the paragraph under it
    # Fix Round K B-084 — no generic fallback: it printed a 2-year warranty and a $20M public liability figure on the quotes of a
    # business that had written no terms. Quote setup › Terms already says "quotes go out without terms until you add one".
    return parsed


def _terms(estimate: dict[str, Any], business: dict[str, Any]) -> str:
    parsed = parse_terms(estimate, business)
    if not parsed:
        return ""
    items = "".join(f"<div class='term'><span class='t'>{i+1}. {_esc(x['t'])}</span><span class='d'>{_esc(x['d'])}</span></div>" for i, x in enumerate(parsed))
    return f"<div class='section'>{_section_hdr('', 'Terms & conditions')}<div class='terms'>{items}</div></div>"


def _milestone_rows(estimate: dict[str, Any], business: dict[str, Any]) -> str:
    from services.payment_plan import milestones_for
    milestones = milestones_for(estimate, business)
    total = float(estimate.get("totalPrice") or 0)
    ms: list[str] = []
    for m in milestones:
        try: pct = float(m.get("pct") or 0)
        except (TypeError, ValueError): pct = 0
        amt = total * (pct / 100) if total else 0
        ms.append(f"<div class='ms'><span class='l'>{_esc(m.get('label', ''))}</span><span class='p'>{pct:g}%{('&nbsp;&nbsp;&nbsp;' + _money(amt)) if amt else ''}</span></div>")
    return "".join(ms)


def _payment_bank(estimate: dict[str, Any], business: dict[str, Any]) -> str:
    return f"""
    <div class='section avoid paybank'>
      <div class='pay'>{_section_hdr('', 'Payment terms')}
        <p class='intro'>Payment is split across milestones so the financial commitment is easy to manage across the life of the project. Amounts below assume the quoted total; variations shift each milestone proportionally.</p>
        {_milestone_rows(estimate, business)}
      </div>
    </div>"""


def _footer_banner(business: dict[str, Any]) -> str:
    phone = _esc(business.get("phone") or "")
    email = _esc(business.get("email") or "")
    contact = " or ".join([b for b in [phone and f"Call {phone}", email and f"email {email}"] if b]) or "reach out anytime"
    big = _esc((business.get("pdf_layout") or {}).get("estimate_footer_text") or "Thank you for the opportunity to provide this estimate.")
    return f"<div class='thanks avoid'><div class='big'>{big}</div><div class='sub'>Questions? {contact}.</div></div>"


def _signed_at(iso: Any, tz_name: str | None) -> str:
    """When the client accepted, in the business's own time zone: "on 3 Jan 2027 at 4:12pm" ("… UTC" when no zone is known)."""
    try:
        d = datetime.fromisoformat(str(iso).replace("Z", "+00:00"))
    except (TypeError, ValueError):
        return ""
    if d.tzinfo is None:
        d = d.replace(tzinfo=UTC)
    zone = ""
    if tz_name:
        from zoneinfo import ZoneInfo
        try:
            d = d.astimezone(ZoneInfo(tz_name))
        except (KeyError, ValueError):
            zone = " UTC"
    else:
        zone = " UTC"
    return f"on {d.day} {d.strftime('%b %Y')} at {d.strftime('%I:%M').lstrip('0')}{d.strftime('%p').lower()}{zone}"


def _signed(estimate: dict[str, Any], business: dict[str, Any]) -> str:
    """Item 7 (Jan 2027) — an accepted quote ends with its signing record: the client's drawn signature, their name and when they accepted
    online; beside it the owner's saved signature (Settings › Business) when there is one. Nothing while the quote isn't accepted."""
    sig = str(estimate.get("signature_data_url") or "")
    if estimate.get("status") != "accepted" or not sig.startswith("data:image/png;base64,"):
        return ""
    when = _signed_at(estimate.get("accepted_at"), business.get("timezone"))
    biz = _esc(business.get("business_name") or "")
    cards = [f"<div class='sgc'><div class='sgi'><img src='{_esc(sig)}'/></div><div class='sgn'>{_esc(estimate.get('signer_name') or estimate.get('clientName') or 'Client')}</div>"
             f"<div class='sgm'>Client · accepted online{(' ' + when) if when else ''}</div></div>"]
    if business.get("signature_url"):
        owner = _esc(business.get("owner_name") or "")
        cards.append(f"<div class='sgc'><div class='sgi'><img src='{_esc(business['signature_url'])}'/></div><div class='sgn'>{owner or biz or 'For the business'}</div>"
                     f"<div class='sgm'>{('For ' + biz) if owner and biz else 'Authorised signature'}</div></div>")
    return (f"<div class='section avoid signed'>{_section_hdr('', 'Signed and accepted')}<div class='sg'>{''.join(cards)}</div>"
            "<p class='sgt'>The client signed online to accept this estimate and the terms above.</p></div>")


def _rating_cards(business: dict[str, Any], accent: str) -> str:
    """Round 74 part 2 — one card per rating platform: mark, "4.9 ★★★★★", "87 reviews on hipages", linked."""
    from services.presentation_pages import PLATFORM_MARKS, PLATFORMS, ratings_of
    cards = []
    for r in ratings_of(business):
        name = PLATFORMS.get(r["platform"], r["platform"])
        mark, colour = PLATFORM_MARKS.get(r["platform"], (name[0].upper(), accent))
        stars = "★" * round(r["rating"]) + "☆" * (5 - round(r["rating"]))
        count = f"{r['count']} review{'s' if r['count'] != 1 else ''} on {_esc(name)}" if r["count"] else f"Reviews on {_esc(name)}"
        inner = f"<span class='mark' style='background:{colour}'>{_esc(mark)}</span><span><span class='rating'>{r['rating']:.1f} <span class='stars'>{stars}</span></span><br/><span class='count'>{count}</span></span>"
        cards.append(f"<a class='rcard' href='{_esc(r['url'])}'>{inner}</a>" if r["url"] else f"<div class='rcard'>{inner}</div>")
    return f"<div class='rcards'>{''.join(cards)}</div>" if cards else ""


def presentation_on(estimate: dict[str, Any], business: dict[str, Any]) -> bool:
    """The one rule for "the presentation is on": switched on for this quote or in the business's Quote PDF list, and it has something to show.
    The PDFs, the email and the client's online quote all ask here."""
    if not (estimate.get("presentation_enabled") or _layout_enabled(business, "estimate", "presentation", default=False)):
        return False
    p = estimate.get("presentation")
    if not isinstance(p, dict):
        return False
    from services.presentation_pages import ensure_blocks, has_content
    return any(has_content(b) for b in ensure_blocks(p))


def _pres_date(v: Any) -> str:
    try:
        d = datetime.fromisoformat(str(v).replace("Z", "+00:00"))
        return f"{d.day} {d.strftime('%b %Y')}"
    except (TypeError, ValueError):
        return ""


PRES_ICONS = {"shield": "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", "star": "M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z",
              "clock": "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M12 7v5l3 2", "broom": "M14 3l-4 9 M6 12h10l2 9H4z M9 16v5 M13 16v5", "award": "M12 3a5 5 0 1 0 0 10a5 5 0 0 0 0-10z M9 12l-2 9 5-3 5 3-2-9",
              "check": "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M8 12l3 3 5-6", "leaf": "M5 19c0-9 5-14 15-14 0 10-5 15-14 14z M5 19l8-8", "home": "M3 11l9-8 9 8 M5 10v10h14V10 M10 20v-6h4v6",
              "brush": "M14 3h6v6l-8 8-4-4z M8 13l-4 4c0 2 1 4 3 4l5-4", "heart": "M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"}


def _pres_icon(name: str, colour: str, size: int = 18) -> str:
    return (f"<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width='{size}' height='{size}' fill='none' stroke='{colour}' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'>"
            f"<path d='{PRES_ICONS.get(name, PRES_ICONS['check'])}'/></svg>")


def _tint(accent: str) -> str:
    """The accent at about 7% on white."""
    try:
        r, g, b = (int(accent[i:i + 2], 16) for i in (1, 3, 5))
        return "#%02x%02x%02x" % tuple(round(255 - (255 - c) * 0.07) for c in (r, g, b))
    except (ValueError, IndexError):
        return "#F7F5FD"


def _pres_css(accent: str, font: str | None, footer: str) -> str:
    """The makeover's own rules, added only to the presentation PDF. `font` None = a row from before the makeover: today's headings."""
    head = {"classic": "font-family: Georgia, 'DejaVu Serif', serif; font-weight: 700;", "clean": "font-family: 'Helvetica', 'Arial', sans-serif; font-weight: 700;",
            "bold": "font-family: Georgia, 'DejaVu Serif', serif; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;"}.get(font or "", "")
    foot = footer.replace("\\", "").replace('"', "'")
    return f"""<style>
@page prescover {{ size: A4; margin: 0; }}
@page prespage {{ @bottom-center {{ content: "{foot} · page " counter(page) " of " counter(pages); font-family: 'Helvetica', 'Arial', sans-serif; font-size: 8px; color: {PAPER_MUTED}; }} }}
.pcover {{ page: prescover; position: relative; width: 210mm; height: 297mm; overflow: hidden; background: {accent}; color: #fff; page-break-after: always; }}
.pcover img.bg {{ position: absolute; left: 0; top: 0; width: 210mm; height: 297mm; object-fit: cover; }}
.pcover .shade {{ position: absolute; left: 0; top: 0; width: 210mm; height: 297mm; background: linear-gradient(rgba(0,0,0,.10) 0%, rgba(0,0,0,.22) 45%, {accent} 100%); }}
.pcover .logo {{ position: absolute; left: 16mm; top: 16mm; background: #fff; border-radius: 8px; padding: 8px 12px; }} .pcover .logo img {{ max-height: 16mm; max-width: 50mm; display: block; }}
.pcover .logo b {{ color: {PAPER_INK}; font-size: 13px; }}
.pcover .nd {{ position: absolute; right: 16mm; top: 17mm; text-align: right; font-size: 10px; line-height: 1.6; }}
.pcover .foot {{ position: absolute; left: 16mm; right: 16mm; bottom: 18mm; }}
.pcover .for {{ font-size: 9px; letter-spacing: 2px; text-transform: uppercase; opacity: .9; }}
.pcover h1 {{ font-size: 34px; line-height: 1.12; margin: 6px 0 8px; color: #fff; {head or "font-family: Georgia, 'DejaVu Serif', serif; font-weight: 700;"} }}
.pcover .addr {{ font-size: 11px; }} .pcover .biz {{ border-top: 1px solid rgba(255,255,255,.45); margin-top: 12px; padding-top: 10px; font-size: 9.5px; }}
.withcover .pres-page {{ page: prespage; }}
{f".pres-block .pres-title, .pres-block .pres-note b, .pb h3 {{ {head} }}" if head else ""}
.pb {{ border-radius: 6px; margin: 0 0 10px; page-break-inside: avoid; }}
.pb.tint {{ background: {_tint(accent)}; padding: 12px 14px; }} .pb.brand {{ background: {accent}; color: #fff; padding: 12px 14px; }}
.pb.brand .pres-title, .pb.brand p, .pb.brand .pi b, .pb.brand .pi span {{ color: #fff; }}
.pb p.pt {{ font-size: 10.5px; line-height: 1.6; margin: 0; white-space: pre-line; }}
.pgrid {{ display: flex; flex-wrap: wrap; gap: 6px; }} .pgrid .c {{ border-radius: 5px; overflow: hidden; position: relative; background: {PAPER_SOFT}; }}
.pgrid .c img, .pba img, .pabout img, .psim img {{ width: 100%; height: 100%; object-fit: cover; display: block; }}
.pba {{ display: flex; gap: 6px; }} .pba div {{ flex: 1; height: 62mm; border-radius: 5px; overflow: hidden; position: relative; }}
.pba i, .psim i {{ position: absolute; left: 6px; top: 6px; font-style: normal; font-size: 8.5px; color: #fff; background: rgba(0,0,0,.5); padding: 2px 6px; border-radius: 4px; }}
.pabout {{ display: flex; gap: 12px; align-items: flex-start; }} .pabout .ph {{ width: 62mm; height: 48mm; border-radius: 5px; overflow: hidden; flex-shrink: 0; }} .pabout .tx {{ flex: 1; }}
.pitems {{ display: flex; flex-wrap: wrap; gap: 8px; }} .pi {{ width: calc(50% - 4px); display: flex; gap: 8px; align-items: flex-start; border: 1px solid {PAPER_RULE}; border-radius: 6px; padding: 9px 10px; background: #fff; color: {PAPER_INK}; }}
.pb.brand .pi b, .pb.brand .pi span {{ color: {PAPER_INK}; }}
.pi b {{ display: block; font-size: 11px; }} .pi span {{ display: block; font-size: 9.5px; line-height: 1.5; color: {PAPER_MUTED}; }}
.pi .n {{ width: 20px; height: 20px; border-radius: 10px; background: {accent}; color: #fff; font-weight: 800; font-size: 10px; text-align: center; line-height: 20px; flex-shrink: 0; }}
.pi.w3 {{ width: calc(33.33% - 6px); }} .pi.full {{ width: 100%; }} .pi .q {{ font-style: italic; color: {PAPER_INK}; }}
.pteam {{ display: flex; flex-wrap: wrap; gap: 10px; }} .pteam div {{ width: calc(25% - 8px); text-align: center; font-size: 9.5px; color: {PAPER_MUTED}; }}
.pteam img, .pteam .none {{ width: 24mm; height: 24mm; border-radius: 12mm; object-fit: cover; display: block; margin: 0 auto 4px; background: {PAPER_SOFT}; }} .pteam b {{ display: block; font-size: 11px; color: {PAPER_INK}; }}
.pb.brand .pteam div, .pb.brand .pteam b {{ color: #fff; }}
.psim {{ display: flex; flex-wrap: wrap; gap: 6px; }} .psim div {{ width: calc(33.33% - 4px); height: 40mm; border-radius: 5px; overflow: hidden; position: relative; }} .psim i {{ top: auto; bottom: 6px; }}
.pcta {{ display: flex; gap: 14px; align-items: center; }} .pcta .qr {{ width: 30mm; flex-shrink: 0; background: #fff; padding: 4px; border-radius: 4px; }} .pcta .qr svg {{ width: 100%; height: auto; display: block; }}
.pcta .btn {{ display: inline-block; margin-top: 8px; background: {accent}; color: #fff; font-weight: 800; font-size: 11px; padding: 7px 12px; border-radius: 5px; }} .pb.brand .pcta .btn {{ background: #fff; color: {accent}; }}
.pcta .lnk {{ font-size: 8.5px; margin-top: 6px; word-break: break-all; }}
</style>"""


def _presentation_showcase(estimate: dict[str, Any], business: dict[str, Any], lead: str = "") -> str:
    """The presentation blocks in the admin's order, split into PDF pages at each `break`. With a `cover` block page 1 is the cover alone, filling the
    page, and the pages after it carry a footer; without one the pages open as before, with the `lead` line on page 1. The Round 74 blocks print as
    they did; the makeover's blocks sit in sections with their background. `estimate["presentation"]` is the resolved copy when it carries `data`."""
    if not presentation_on(estimate, business):
        return ""
    p = estimate["presentation"]
    from services.presentation_pages import ensure_blocks, look_of, split_pages
    blocks = ensure_blocks(p)
    accent, font = look_of(p, business, BRAND_ACCENT)
    made_over = isinstance(p.get("look"), dict) or any(b["type"] == "cover" for b in blocks)  # an empty block or photo slot is skipped; a Round 74 row prints as it did
    data = p.get("data") if isinstance(p.get("data"), dict) else {}
    client = data.get("client") or {}

    def cell(url: str, cap: str, cls: str) -> str:
        img = f"<img src='{_esc(url)}' alt='{_esc(cap)}'/>" if url else ""
        c = f"<span class='cap'>{_esc(cap)}</span>" if (url and cap) else ""
        return f"<div class='{cls}{' empty' if not url else ''}'>{img}{c}</div>"

    def heading(b: dict[str, Any]) -> str:
        return f"<div class='pres-title'>{_esc(b['heading'])}</div>" if b.get("heading") else ""

    def sec(b: dict[str, Any], inner: str) -> str:
        """A block in its section: the background when it has one."""
        if not inner:
            return ""
        return f"<div class='pb {b['bg']}'>{inner}</div>" if b.get("bg") in ("tint", "brand") else inner

    def items(b: dict[str, Any], row) -> str:
        rows = [row(n, x) for n, x in enumerate(b.get("items") or [], 1)]
        return heading(b) + f"<div class='pitems'>{''.join(r for r in rows if r)}</div>" if any(rows) else ""

    def render(b: dict[str, Any]) -> str:
        t = b["type"]
        if t == "hero":
            return "" if made_over and not b.get("photo") else sec(b, heading(b) + cell(b.get("photo") or "", b.get("caption") or "", "pres-hero"))
        if t == "grid" and b.get("cols"):
            shots = [(u, b["captions"][i]) for i, u in enumerate(b["photos"]) if u]
            w, h = {2: ("calc(50% - 3px)", "52mm"), 3: ("calc(33.33% - 4px)", "44mm"), 4: ("calc(25% - 4.5px)", "34mm")}[b["cols"]]
            return sec(b, heading(b) + "<div class='pgrid' style='margin-bottom:12px'>" + "".join(f"<div class='c' style='width:{w};height:{h}'><img src='{_esc(u)}' alt=''/>{f'<span class=cap>{_esc(c)}</span>' if c else ''}</div>" for u, c in shots) + "</div>") if shots else ""
        if t == "grid":
            cls = "pres-cell" if b["layout"] == "2x2" else "pres-wide"
            row = "pres-grid" if b["layout"] == "2x2" else "pres-wide-row"
            return sec(b, heading(b) + f"<div class='{row}'>{''.join(cell(u, b['captions'][i], cls) for i, u in enumerate(b['photos']) if u or not made_over)}</div>") if not made_over or any(b["photos"]) else ""
        if t == "message":
            head = f"<b>{_esc(b['heading'])}</b>" if b.get("heading") else ""
            return sec(b, f"<div class='pres-note' style='border-left-color:{accent}'>{head}<p>{_esc(b.get('text') or '')}</p></div>")
        if t == "about" and b.get("photo"):
            ph = f"<div class='ph'><img src='{_esc(b['photo'])}' alt=''/></div>"
            tx = f"<div class='tx'>{heading(b)}<p class='pres-story'>{_esc(b.get('text') or '')}</p></div>"
            return sec(b, f"<div class='pabout'>{ph + tx if b.get('side') == 'left' else tx + ph}</div>")
        if t == "about":
            story = _esc(b.get("text") or "")
            return sec(b, heading(b) + (f"<p class='pres-story'>{story}</p>" if story else ""))
        if t == "reviews":
            cards = _rating_cards(business, accent)
            return sec(b, heading(b) + cards) if cards else ""
        if t == "links":
            tiles = []
            if p.get("drive_photos_url"):
                tiles.append(f"<a class='drive-tile' href='{_esc(p['drive_photos_url'])}'><span class='icon'>📸</span><span><span class='label'>Full photo gallery</span><br/><span class='s'>Google Drive</span></span></a>")
            if p.get("drive_videos_url"):
                tiles.append(f"<a class='drive-tile' href='{_esc(p['drive_videos_url'])}'><span class='icon'>▶</span><span><span class='label'>Walkthrough videos</span><br/><span class='s'>Google Drive</span></span></a>")
            for u in [x for x in (p.get("youtube_urls") or []) if x][:3]:
                tiles.append(f"<a class='drive-tile' href='{_esc(u)}'><span class='icon'>▶</span><span><span class='label'>Video</span><br/><span class='s'>YouTube</span></span></a>")
            return f"<div class='drive-row'>{''.join(tiles)}</div>" if tiles else ""
        if t == "before_after":
            shots = [(k.capitalize(), b.get(k)) for k in ("before", "after") if b.get(k)]
            return sec(b, heading(b) + "<div class='pba' style='margin-bottom:12px'>" + "".join(f"<div><img src='{_esc(u)}' alt=''/><i>{k}</i></div>" for k, u in shots) + "</div>") if shots else ""
        if t == "process":
            return sec(b, items(b, lambda n, x: f"<div class='pi'><div class='n'>{n}</div><div><b>{_esc(x['title'])}</b><span>{_esc(x['text'])}</span></div></div>" if x["title"] or x["text"] else ""))
        if t in ("why", "badges"):
            return sec(b, items(b, lambda n, x: f"<div class='pi'>{_pres_icon(x['icon'], accent)}<div><b>{_esc(x['title'])}</b><span>{_esc(x['text'])}</span></div></div>" if x["title"] or x["text"] else ""))
        if t == "testimonials":
            by = lambda x: " · ".join(v for v in (x["name"], x["suburb"]) if v)
            return sec(b, items(b, lambda n, x: f"<div class='pi'><div><span class='q'>“{_esc(x['quote'])}”</span><b style='margin-top:4px'>{_esc(by(x))}</b></div></div>" if x["quote"] else ""))
        if t == "faq":
            return sec(b, items(b, lambda n, x: f"<div class='pi full'><div><b>{_esc(x['q'])}</b><span>{_esc(x['a'])}</span></div></div>" if x["q"] else ""))
        if t == "team":
            people = [x for x in b.get("items") or [] if x["name"] or x["photo"]]
            face = lambda x: f"<img src='{_esc(x['photo'])}' alt=''/>" if x["photo"] else "<div class='none'></div>"
            return sec(b, heading(b) + "<div class='pteam'>" + "".join(f"<div>{face(x)}<b>{_esc(x['name'])}</b>{_esc(x['role'])}</div>" for x in people) + "</div>") if people else ""
        if t == "colours":
            cols = data.get("colours") or []
            return sec(b, heading(b) + "<div class='pitems'>" + "".join(f"<div class='pi w3'><div><b>{_esc(c['name'])}</b><span>{_esc(c.get('product') or '')}</span><span>{_esc(', '.join(c.get('areas') or []))}</span></div></div>" for c in cols) + "</div>") if cols else ""
        if t == "similar":
            jobs = (data.get("similar") or [])[: b.get("count") or 3]
            return sec(b, heading(b) + "<div class='psim' style='margin-bottom:12px'>" + "".join(f"<div><img src='{_esc(j['photo'])}' alt=''/><i>{_esc(' · '.join(v for v in (j.get('suburb'), j.get('type'), j.get('year')) if v))}</i></div>" for j in jobs) + "</div>") if jobs else ""
        if t == "cta":
            link, qr = data.get("link") or "", ""
            if link:
                import segno
                qr = f"<div class='qr'>{segno.make(link, error='m').svg_inline(scale=3, border=1, omitsize=True)}</div>"
            words = f"<p class='pt'>{_esc(b.get('text') or '')}</p>" if b.get("text") else ""
            under = f"<div class='lnk'>{_esc(link)}</div>" if link else ""
            body = f"<div class='pcta'>{qr}<div>{heading(b)}{words}<div class='btn'>{_esc(b.get('button') or '')}</div>{under}</div></div>"
            return f"<div class='pb {b['bg'] if b.get('bg') in ('tint', 'brand') else 'tint'}'>{body}</div>"
        return ""

    cover = blocks[0] if blocks and blocks[0]["type"] == "cover" else None
    biz_name = business.get("business_name") or "Painting Contractor"
    html = ""
    if cover:
        number = estimate.get("estimate_number") or ""
        nd = f"<div class='nd'>{_esc(number)}<br/>{_esc(_pres_date(estimate.get('createdAt') or estimate.get('created_at')))}</div>" if cover.get("show_number_date") else ""
        logo = f"<div class='logo'><img src='{_esc(business['logo_url'])}'/></div>" if business.get("logo_url") else f"<div class='logo'><b>{_esc(biz_name)}</b></div>"
        who = estimate.get("clientName") or client.get("name") or ""
        bg = f"<img class='bg' src='{_esc(cover['photo'])}' alt=''/><div class='shade'></div>" if cover.get("photo") else ""
        html += (f"<div class='pcover'>{bg}{logo}{nd}<div class='foot'>{f'<div class=for>Prepared for {_esc(who)}</div>' if who else ''}<h1>{_esc(cover.get('heading') or '')}</h1>"
                 f"<div class='addr'>{_esc(client.get('address') or '')}</div><div class='biz'>{_esc(' · '.join(x for x in (biz_name, business.get('phone'), business.get('email')) if x))}</div></div></div>")
    pages = split_pages([b for b in blocks if b["type"] != "cover"])
    for n, page in enumerate(pages, 1):
        inner = "".join(render(b) for b in page)
        if cover:
            if inner:
                html += f"<div class='pres-page'{' style=page-break-before:avoid' if n == 1 else ''}>{inner}</div>"
            continue
        tag = f"Presentation · page {n}{f' of {len(pages)}' if len(pages) > 1 else ''}"
        first = bool(lead) and n == 1
        attrs = " style='page-break-before: avoid'" if first else ""
        lead_html = f"<div class='pres-tag'>{_esc(lead)}</div>" if first else ""
        html += f"<div class='pres-page'{attrs}>{lead_html}<div class='pres-tag'>{tag}</div>{inner}</div>"
    return f"{_pres_css(accent, font if isinstance(p.get('look'), dict) else None, biz_name)}<div class='pres-block{' withcover' if cover else ''}'>{html}</div>"


# ─── Estimate PDF ─────────────────────────────────────────────────────────

ESTIMATE_SECTION_ORDER = ["hero", "about", "client-job", "cost-breakdown", "products", "total", "terms", "payment-bank", "footer", "presentation"]
INVOICE_SECTION_ORDER = ["header", "client-block", "line-items", "totals", "bank", "payment-history", "notes", "footer", "branding"]  # Round 64 — pay-strip removed; saved layouts carrying it are ignored
_DEFAULT_OFF = {("estimate", "presentation"), ("invoice", "branding")}
_LOCKED = {"hero", "client-job", "cost-breakdown", "total", "header", "client-block", "line-items", "totals"}


def _layout_sections(business: dict[str, Any], doc: str) -> list[dict[str, Any]]:
    """Ordered [{id, enabled}] for a doc type — saved config first, then any missing ids appended."""
    default_order = ESTIMATE_SECTION_ORDER if doc == "estimate" else INVOICE_SECTION_ORDER
    saved = [s for s in ((business.get("pdf_layout") or {}).get(doc) or []) if isinstance(s, dict) and s.get("id") in default_order]
    seen = {s["id"] for s in saved}
    out = [{"id": s["id"], "enabled": bool(s.get("enabled", True))} for s in saved]
    out += [{"id": sid, "enabled": (doc, sid) not in _DEFAULT_OFF} for sid in default_order if sid not in seen]
    for s in out:
        if s["id"] in _LOCKED:
            s["enabled"] = True
    return [s for s in out if s["id"] == "hero"] + [s for s in out if s["id"] != "hero"]  # letterhead always first


def _layout_enabled(business: dict[str, Any], doc: str, section_id: str, default: bool = True) -> bool:
    for s in _layout_sections(business, doc):
        if s["id"] == section_id:
            return s["enabled"]
    return default


def _renumber_sections(body: str) -> str:
    """Number every visible section badge 01, 02, … in document order."""
    counter = {"n": 0}

    def repl(_m) -> str:
        counter["n"] += 1
        return f"<div class='sn'>{counter['n']:02d}</div>"

    return re.sub(r"<div class='sn'>\d+</div>", repl, body)


def render_estimate_pdf(estimate: dict[str, Any], business_profile: dict[str, Any], crew: bool = False) -> bytes:
    """Render the editorial 'Trade Services' quote as a print-ready PDF."""
    accent = business_profile.get("pdf_accent_color") or BRAND_ACCENT
    doc_number = estimate.get("estimate_number") or (estimate.get("id") or estimate.get("_id") or "")[:8].upper()
    created_at = estimate.get("createdAt") or estimate.get("created_at")
    valid_until = _valid_until(created_at, int(business_profile.get("validity_days") or 30))

    renderers = {
        "hero": lambda: _hero(business_profile, doc_number, created_at, valid_until, estimate.get("status"), revised_at=estimate.get("revised_at") if int(estimate.get("revision") or 1) > 1 else None),  # Round 68 E7 · Round 101 §3
        "about": lambda: _about_us(business_profile),
        "client-job": lambda: _client_job(estimate),
        "cost-breakdown": lambda: _cost_breakdown(estimate) + _disclosures(estimate, business_profile) + (_variations_crew(estimate) if crew else ""),
        "products": lambda: _products(estimate),
        "total": lambda: "" if crew else _totals(estimate, business_profile, beside_terms=beside) + _approved_variations(estimate),
        "terms": lambda: _terms(estimate, business_profile),
        "payment-bank": lambda: "" if beside or crew else _payment_bank(estimate, business_profile),  # with the totals on, Payment terms print beside them
        "footer": lambda: _footer_banner(business_profile),
    }
    sections = [s for s in _layout_sections(business_profile, "estimate") if s["id"] != "presentation"]  # the presentation is its own PDF
    on = {s["id"] for s in sections if s["enabled"]}
    beside = "total" in on and "payment-bank" in on
    tok = _CREW.set(crew)
    try:
        parts = [(s["id"], renderers[s["id"]]()) for s in sections if s["enabled"]]
    finally:
        _CREW.reset(tok)
    signed = "" if crew else _signed(estimate, business_profile)  # Item 7 — the signing record, before the thank-you footer
    if signed:
        parts.insert(next((i for i, (sid, _) in enumerate(parts) if sid == "footer"), len(parts)), ("signed", signed))
    body = "".join(h for _, h in parts)
    return _render(_renumber_sections(body), accent, _CREW_CSS if crew else "")


def render_presentation_pdf(estimate: dict[str, Any], business_profile: dict[str, Any]) -> bytes | None:
    """The presentation on its own, beside the quote. None when the presentation is off."""
    if not presentation_on(estimate, business_profile):
        return None
    number = estimate.get("estimate_number") or (estimate.get("id") or estimate.get("_id") or "")[:8].upper()
    lead = f"{business_profile.get('business_name') or 'Painting Contractor'} · Presentation for {estimate.get('clientName') or 'you'} · with estimate {number}"
    from services.presentation_pages import look_of
    return _render(_presentation_showcase(estimate, business_profile, lead), look_of(estimate.get("presentation"), business_profile, BRAND_ACCENT)[0])


# ─── Invoice PDF (unchanged classic layout) ──────────────────────────────

_INVOICE_CSS = """
@page { size: A4; margin: 22mm 18mm 22mm 18mm; }
* { box-sizing: border-box; }
body { font-family: 'Helvetica', 'Arial', sans-serif; color: #0a0a0a; font-size: 11px; line-height: 1.45; }
.muted { color: #777; font-size: 9.5px; }
.header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0a0a0a; padding-bottom: 12px; margin-bottom: 18px; }
.brand h1 { margin: 0 0 4px 0; font-size: 22px; letter-spacing: -0.5px; }
.brand p { margin: 0; color: #555; font-size: 10px; }
.doc-meta { text-align: right; }
.doc-meta .label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.5px; color: #888; }
.doc-meta .num { font-size: 16px; font-weight: 700; margin-top: 2px; }
.doc-meta .meta-row { font-size: 10px; color: #555; margin-top: 8px; }
.two-col { display: flex; gap: 24px; margin-bottom: 18px; }
.two-col .col { flex: 1; }
.block-label { font-size: 9px; text-transform: uppercase; letter-spacing: 0.5px; color: #888; margin-bottom: 4px; }
.block-body { font-size: 11px; color: #0a0a0a; }
.block-body strong { display: block; font-size: 12px; margin-bottom: 2px; }
h3 { font-size: 13px; margin: 18px 0 8px 0; padding-bottom: 4px; border-bottom: 1px solid #e5e5e5; }
table.items { width: 100%; border-collapse: collapse; margin-top: 6px; }
table.items th, table.items td { padding: 7px 10px; text-align: left; font-size: 10.5px; }
table.items th { background: #f5f5f5; font-weight: 700; font-size: 9.5px; text-transform: uppercase; letter-spacing: 0.4px; }
table.items td.num, table.items th.num { text-align: right; }
table.items tr { border-bottom: 1px solid #eee; }
.totals { margin-top: 14px; margin-left: auto; width: 55%; }
.totals .row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 11px; }
.totals .row.divider { border-top: 1px solid #ddd; margin-top: 6px; padding-top: 8px; }
.totals .row.grand { border-top: 2px solid #0a0a0a; padding-top: 10px; font-size: 16px; font-weight: 700; }
.payment-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 11px; color: #166534; }
.balance { font-weight: 700; }
.terms { font-size: 10px; color: #444; white-space: pre-wrap; margin-top: 18px; padding-top: 12px; border-top: 1px solid #e5e5e5; }
.notes { font-size: 10.5px; color: #333; margin-top: 10px; padding: 10px 12px; background: #fafafa; border-left: 3px solid #0a0a0a; }
.footer { margin-top: 22px; font-size: 9px; color: #888; text-align: center; }
.status-pill { display: inline-block; padding: 3px 10px; border-radius: 100px; font-size: 9px; font-weight: 700; letter-spacing: 0.6px; text-transform: uppercase; }
.status-paid     { background: #DCFCE7; color: #166534; }
.status-partial  { background: #FEF3C7; color: #92400E; }
.status-sent     { background: #DBEAFE; color: #1E40AF; }
.status-viewed   { background: #FEF3C7; color: #92400E; }
.status-on_hold  { background: #F3E8FF; color: #6B21A8; }
"""


INVOICE_CSS = """@page{size:A4;margin:16mm 14mm} .brand .logo{max-width:140px;max-height:44px;margin-bottom:8px;display:block} body{font-family:Helvetica,Arial,sans-serif;font-size:11px;color:#1E1C1A} .mono{font-family:Menlo,Consolas,monospace} .header{display:flex;justify-content:space-between;border-bottom:1px solid #E5E1DA;padding-bottom:16px;margin-bottom:18px} .brand h1{margin:0;font-size:18px} .brand p{margin:3px 0 0;color:#6B665E;font-size:10px} .doc-meta{text-align:right} .label{font-size:26px;font-weight:800;letter-spacing:2px} .meta-row{font-size:10.5px;color:#6B665E;margin-top:2px} .banner{padding:8px 12px;border-radius:8px;margin-bottom:10px;font-weight:700} .banner.ok{background:#E8F5EC;color:#2E7D4F} .banner.bad{background:#FBEAE8;color:#B3261E} .boxes{display:flex;gap:10px;margin:10px 0} .box{flex:1;background:#F4F2EE;border-radius:8px;padding:10px 12px} .box .k{font-size:9.5px;text-transform:uppercase;letter-spacing:.6px;color:#6B665E} .box .v{font-size:16px;font-weight:700;margin-top:4px;font-family:Menlo,Consolas,monospace} .two-col{display:flex;gap:14px;margin:16px 0} .col{flex:1;border:1px solid #E5E1DA;border-radius:8px;padding:14px} .block-label{font-size:9.5px;text-transform:uppercase;letter-spacing:.6px;color:#6B665E;margin-bottom:4px} .covers{background:#F4F2EE;border-radius:8px;padding:10px 12px;margin:14px 0} .sec{margin-top:22px} .sec-head{display:flex;justify-content:space-between;font-weight:700;border-bottom:2px solid #1E1C1A;padding-bottom:4px} table.items{width:100%;border-collapse:collapse} table.items th{font-size:9.5px;text-transform:uppercase;letter-spacing:.5px;color:#6B665E;text-align:left;padding:9px 4px;border-bottom:1px solid #E5E1DA} table.items td{padding:10px 4px;border-bottom:1px solid #F0EDE7;vertical-align:top} .num{text-align:right;font-family:Menlo,Consolas,monospace} .detail{color:#6B665E;font-size:10px} .msg{margin:12px 0;padding:10px 12px;border-left:3px solid #E5E1DA;color:#3d3a36} .totals-wrap{margin-left:auto;width:55%;margin-top:18px} table.totals{width:100%;border-collapse:collapse} table.totals td{padding:7px 4px;border-bottom:1px solid #F0EDE7} table.totals tr.total td{font-weight:800;font-size:12.5px;border-bottom:2px solid #1E1C1A} table.totals tr.incl td{font-size:9.5px;color:#6B665E;border-bottom:none} .bal{display:flex;justify-content:space-between;background:#EEF4F0;border-radius:8px;padding:12px 14px;margin-top:12px;font-weight:800;font-size:14px} .pay .k{display:inline-block;width:88px;color:#6B665E} .foot{text-align:center;margin-top:32px;border-top:1px solid #E5E1DA;padding-top:16px}"""


def _inv_logo(bp: dict[str, Any]) -> str:
    """The business logo above the name, as the quote's header draws it; a logo still being moved (/pending) draws nothing."""
    u = str(bp.get("logo_url") or "")
    return f"<img class='logo' src='{_esc(u)}'/>" if u and not u.endswith("/pending") else ""


def render_invoice_pdf(document: dict[str, Any], business_profile: dict[str, Any] | None = None) -> bytes:
    """Round 7 §7 — renders the same client document as the builder Client view and the public page."""
    d = document
    bp = d.get("business_profile") or business_profile or {}
    accent = bp.get("invoice_accent_color") or "#34295E"
    st = d.get("status") or "draft"
    paid = float(d.get("amount_paid") or 0); total = float(d.get("total") or 0); credited = float(d.get("amount_credited") or 0); bal = max(0.0, round(total - paid - credited, 2))
    is_paid = st == "paid" or (total > 0 and bal <= 0)
    due_txt = _fmt_date(d.get("due_date")) if d.get("due_date") else (d.get("terms_label") or f"{d.get('terms_days', 14)} days from sending")
    banner = ""
    if is_paid:
        banner = f"<div class='banner ok'>Paid in full on {_fmt_date(d.get('paid_at'))}. Thank you!</div>"
    elif st == "overdue":
        banner = f"<div class='banner bad'>This invoice was due on {_fmt_date(d.get('due_date'))}. {_money(bal)} is outstanding.</div>"
    head = f"""<div class='header'><div class='brand'>{_inv_logo(bp)}<h1>{_esc(bp.get('business_name') or 'Painting Contractor')}</h1>
      <p>{' · '.join(_esc(x) for x in [f"ABN {bp.get('abn')}" if bp.get('abn') else '', f"Lic. {bp.get('licence_number')}" if bp.get('licence_number') else '', bp.get('address') or '', bp.get('phone') or '', bp.get('email') or ''] if x)}</p></div>
      <div class='doc-meta'><div class='label' style='color:{accent}'>INVOICE</div><div class='meta-row'>Invoice # <b class='mono'>{_esc(d.get('invoice_number'))}</b></div>
      <div class='meta-row'>Issued <b class='mono'>{_fmt_date(d.get('issue_date'))}</b></div><div class='meta-row'>Due <b class='mono'>{_esc(due_txt)}</b></div>
      {f"<div class='meta-row'>Quote <b class='mono'>{_esc(d['covers']['quote_number'])}</b></div>" if d.get('covers') else ''}
      {f"<div class='meta-row'>Ref <b class='mono'>{_esc(d['reference'])}</b></div>" if d.get('reference') else ''}</div></div>"""
    cov = d.get("covers")
    job = ""
    if cov or d.get("job_address"):
        job_type = f"<b>{_esc((cov or {}).get('quote_type'))}</b><br/>" if (cov or {}).get('quote_type') else ""  # Fix Round K B-067 — the Job box is the job: its type and the address
        job = f"<div class='col'><div class='block-label'>Job</div><div class='block-body'>{job_type}{_esc(d.get('job_address') or (cov or {}).get('quote_address') or '')}</div></div>"
    client = f"""<div class='two-col'><div class='col'><div class='block-label'>Bill to</div><div class='block-body'><strong>{_esc(d.get('clientName') or '—')}</strong><br/>{_esc(d.get('clientAddress') or '')}<br/>{_esc(d.get('clientPhone') or '')}<br/>{_esc(d.get('clientEmail') or '')}</div></div>{job}</div>"""
    covers_html = ""
    if cov:
        k = cov.get("kind")
        if k == "milestone":
            covers_html = f"<div class='covers'><b>This invoice covers:</b> {_esc(cov['label'])} · {cov['pct']:g}% of quote {_esc(cov['quote_number'])} ({_money(cov['quote_total'])})</div>"
        elif k == "full":
            covers_html = f"<div class='covers'><b>This invoice covers:</b> the full quote {_esc(cov['quote_number'])}</div>"
        elif k == "balance":
            covers_html = f"<div class='covers'><b>This invoice covers:</b> the remaining balance of quote {_esc(cov['quote_number'])}</div>"
        else:
            covers_html = f"<div class='covers'>This invoice relates to quote {_esc(cov['quote_number'])} · {_money(cov['invoiced_before'])} invoiced before this</div>"
    def _row(r):
        det = f"<br/><span class='detail'>{_esc(r['detail'])}</span>" if r.get("detail") else ""
        if r.get("scope"):  # Fix Round K B-067 — the work this charge is for
            det += f"<br/><span class='detail' style='white-space:pre-line'>{_esc(r['scope'])}</span>"
        return f"<tr><td><b>{_esc(r['name'])}</b>{det}</td><td class='num'>{r['qty']:g}</td><td class='num'>{_esc(r['unit'])}</td><td class='num'>{_money(r['rate'])}</td><td class='num'>{_money(r['total'])}</td></tr>"
    rows = "".join(_row(r) for r in d.get("rows") or [])
    charges = f"<div class='sec'><div class='sec-head'><span>Charges</span><span class='mono'>{_money(d.get('subtotal'))}</span></div><table class='items'><thead><tr><th>Description</th><th class='num'>Qty</th><th class='num'>Unit</th><th class='num'>Rate</th><th class='num'>Amount</th></tr></thead><tbody>{rows}</tbody></table></div>"
    msg = f"<div class='msg'>{_esc(d['note_client'])}</div>" if d.get("note_client") else ""
    disc = d.get("discount") or {}
    disc_label = "Discount" + (f" · {_esc(disc.get('reason'))}" if disc.get("reason") else "") + (f" ({float(disc.get('value') or 0):g}%)" if (disc.get("type") or "percent") == "percent" else "")
    disc_row = f"<tr><td>{disc_label}</td><td class='num'>−{_money(d.get('discount_amount'))}</td></tr>" if disc.get("enabled") and float(d.get("discount_amount") or 0) > 0 else ""
    tax = d.get("tax") or {}
    incl = bool(d.get("gst_inclusive")) and tax.get("enabled", True)  # Round 72
    tl, trt = _esc(tax.get('label') or 'GST'), float(tax.get('rate') or 10)
    tax_row = "" if incl or not tax.get("enabled", True) else f"<tr><td>{tl} ({trt:g}%)</td><td class='num'>{_money(d.get('tax_amount'))}</td></tr>"
    incl_row = f"<tr class='incl'><td>Includes {tl} {trt:g}%</td><td class='num'>{_money(d.get('tax_amount'))}</td></tr>" if incl else ""
    paid_row = f"<tr><td>Paid</td><td class='num' style='color:#2E7D4F'>−{_money(paid)}</td></tr>" if paid > 0 else ""
    totals = f"<div class='totals-wrap'><table class='totals'><tr><td>Subtotal{' incl. ' + tl if incl else ''}</td><td class='num'>{_money(d.get('subtotal'))}</td></tr>{disc_row}{tax_row}<tr class='total'><td>Total</td><td class='num'>{_money(total)}</td></tr>{incl_row}{paid_row}</table><div class='bal' style='color:{accent};background:{_rgba(accent, 0.08)}'><span>{'Paid in full' if is_paid else 'Balance due'}</span><span class='mono'>{'' if is_paid else _money(bal)}</span></div></div>"
    pays = ""
    if d.get("payments"):
        def _prow(p):
            note = f" · {_esc(p['notes'])}" if p.get("notes") else ""
            return f"<tr><td>{_fmt_date(p.get('date'))}</td><td>{_esc(method_label(p.get('method')))}{note}</td><td class='num'>{_money(p['amount'])}</td></tr>"
        pays = "<div class='sec'><div class='block-label'>Payments received</div><table class='items'>" + "".join(_prow(p) for p in d["payments"]) + "</table></div>"
    if d.get("credits"):
        pays += "<div class='sec'><div class='block-label'>Credits applied</div><table class='items'>" + "".join(f"<tr><td>{_esc(c.get('number') or 'Credit note')}</td><td>{_esc(c.get('reason') or '')}</td><td class='mono' style='text-align:right'>−{_money(float(c.get('amount') or 0))}</td></tr>" for c in d["credits"]) + "</table></div>"
    bank = {} if d.get("pay_online") else (d.get("bank_details") or bp.get("bank_details") or {})
    bank_html = (f"<div><span class='k'>Account name</span> {_esc(bank.get('account_name'))}</div><div><span class='k'>BSB</span> {_esc(bank.get('bsb'))}</div><div><span class='k'>Account no.</span> {_esc(bank.get('acc_no'))}</div>" if bank.get("acc_no") or bank.get("bsb") else "")
    if d.get("pay_online") and d.get("share_token"):  # the business takes payment through its own Stripe
        pay_url = f"{os.environ.get('APP_PUBLIC_URL', '').rstrip('/')}/invoice/{d['share_token']}"
        bank_html = f"<div><span class='k'>Pay online:</span> <a href='{_esc(pay_url)}' style='color:{accent}'>{_esc(pay_url)}</a></div>"
    terms_days = d.get("terms_days", bp.get("invoice_terms_days", 14))
    try:
        terms_days = int(terms_days)
    except (TypeError, ValueError):
        terms_days = 14
    terms_line = "Payable on receipt." if terms_days == 0 else f"Payable within {terms_days} days of the issue date."
    bank_sec = f"<div class='sec'><div class='block-label'>{'Bank details &amp; payment terms' if bank_html and not d.get('pay_online') else 'Payment terms'}</div><div class='col pay'>{bank_html}<div><span class='k'>Reference</span> <b class='mono'>{_esc(d.get('invoice_number'))}</b></div></div><div class='detail' style='margin-top:6px'>{terms_line} {_esc(d.get('terms_text') or '')}</div></div>"
    contact = " or ".join(x for x in [f"call {_esc(bp.get('phone'))}" if bp.get("phone") else "", f"email {_esc(bp.get('email'))}" if bp.get("email") else ""] if x)
    foot = f"<div class='foot'><b>{_esc(d.get('footer_text') or (bp.get('pdf_layout') or {}).get('invoice_footer_text') or 'Thank you for your business.')}</b>{f'<br/><span class=detail>Questions? Just {contact}.</span>' if contact else ''}</div>"
    branding = ""
    if (bp.get("pdf_layout") or {}).get("invoice_match_branding"):
        rating, count, url = bp.get("google_review_rating"), bp.get("google_review_count"), bp.get("google_reviews_url")
        link = f" · <a href='{_esc(url)}' style='color:{accent}'>Read our reviews</a>" if url else ""
        rev = f"<div class='reviews' style='color:{accent}'>★ {float(rating):g} from {int(count)} Google reviews{link}</div>" if rating and count else ""
        about_blurb, stats = about_parts(bp)  # Fix Round K B-084 — no sample blurb or stats
        about_p = f"<p>{_esc(about_blurb)}</p>" if about_blurb else ""
        cells = [f"<td><div class='stat'><b>{_esc(s.get('value', ''))}</b><span>{_esc(s.get('label', ''))}</span></div></td>" for s in stats]
        grid = "".join(f"<tr>{cells[i]}{cells[i + 1] if i + 1 < len(cells) else '<td></td>'}</tr>" for i in range(0, len(cells), 2))
        branding = f"<div class='sec brandwrap'><table class='about'><tr><td class='blurb'><div class='tag'>About us</div>{about_p}{rev}</td><td class='statcol'><table class='stats'>{grid}</table></td></tr></table></div>" if (about_blurb or stats or rev) else ""
    parts = {"header": banner + head, "client-block": client, "line-items": covers_html + charges, "totals": totals, "bank": bank_sec, "payment-history": pays, "notes": msg, "footer": foot, "branding": branding}
    css = INVOICE_CSS + f" .brandwrap{{background:#F4F2EE;border-radius:8px;padding:10px 12px;page-break-inside:avoid}} table.about{{width:100%;border-collapse:collapse}} table.about td{{vertical-align:top;padding:0}} td.blurb{{width:58%;padding-right:14px !important}} td.blurb p{{margin:6px 0 0;color:#3d3a36;font-size:10.5px;line-height:1.5}} .tag{{font-size:9.5px;text-transform:uppercase;letter-spacing:.6px;color:{accent};font-weight:700}} table.stats{{width:100%;border-collapse:separate;border-spacing:6px 6px;margin:-6px}} table.stats td{{width:50%}} .stat{{background:#fff;border-radius:6px;padding:7px 10px}} .stat b{{display:block;font-size:12px;font-weight:800;color:#1E1C1A}} .stat span{{display:block;color:#6B665E;font-size:9px;margin-top:2px}} .reviews{{margin-top:8px;font-size:10.5px;font-weight:700}} .reviews a{{text-decoration:none}}"
    body = "".join(parts.get(sec["id"], "") for sec in _layout_sections(bp, "invoice") if sec["enabled"])
    return _html(f"<!doctype html><html><head><meta charset='utf-8'><style>{css}</style></head><body>{body}</body></html>").write_pdf()


def _cn_gst_box(cn: dict) -> str:
    """B-144 — the "GST included" box is left out when the credit carries no GST."""
    g = float(cn.get("gst") or 0)
    return f"<div class='box'><div class='k'>GST included</div><div class='v'>{_money(g)}</div></div>" if g > 0 else ""


def render_credit_note_pdf(cn: dict[str, Any], business_profile: dict[str, Any] | None = None) -> bytes:
    """Round 12 §4 — credit note, same template family as the invoice."""
    bp = business_profile or {}
    accent = "#2E7D4F"
    head = f"""<div class='header'><div class='brand'>{_inv_logo(bp)}<h1>{_esc(bp.get('business_name') or 'Painting Contractor')}</h1>
      <p>{' · '.join(_esc(x) for x in [f"ABN {bp.get('abn')}" if bp.get('abn') else '', bp.get('address') or '', bp.get('phone') or '', bp.get('email') or ''] if x)}</p></div>
      <div class='doc-meta'><div class='label' style='color:{accent}'>CREDIT NOTE</div><div class='meta-row'>Credit note # <b class='mono'>{_esc(cn.get('number'))}</b></div>
      <div class='meta-row'>Issued <b class='mono'>{_fmt_date(cn.get('created_at'))}</b></div>
      {f"<div class='meta-row'>Against invoice <b class='mono'>{_esc(cn['invoice_number'])}</b></div>" if cn.get('invoice_number') else ''}</div></div>"""
    rows = "".join(f"<tr><td>{_esc(l.get('description') or '')}</td><td class='mono' style='text-align:right'>{float(l.get('qty') or 1):g}</td><td class='mono' style='text-align:right'>{_money(float(l.get('amount') or 0))}</td></tr>" for l in cn.get("lines") or [])
    if not rows:
        rows = f"<tr><td>{_esc(cn.get('reason') or str(cn.get('kind') or 'Credit').title())}</td><td></td><td class='mono' style='text-align:right'>{_money(float(cn.get('amount') or 0))}</td></tr>"
    body = f"""{head}<div class='sec'><div class='block-label'>To</div><div>{_esc(cn.get('client_name') or '')}</div></div>
      <div class='sec'><table class='items'><tr><th>Description</th><th style='text-align:right'>Qty</th><th style='text-align:right'>Amount</th></tr>{rows}</table></div>
      <div class='boxes'><div class='box'><div class='k'>{'Credit incl. GST' if float(cn.get('gst') or 0) > 0 else 'Credit'}</div><div class='v'>{_money(float(cn.get('amount') or 0))}</div></div>{_cn_gst_box(cn)}
      <div class='box'><div class='k'>Status</div><div class='v'>{_esc(str(cn.get('status') or '').title())}</div></div></div>
      <div class='sec'><div class='block-label'>Reason</div><div>{_esc(cn.get('reason') or '')}</div></div>"""
    return _html(f"<!doctype html><html><head><meta charset='utf-8'><style>{INVOICE_CSS}</style></head><body>{body}</body></html>").write_pdf()


# ---------------------------------------------------------------- Round 14 · completion report
def render_completion_report_pdf(r: dict[str, Any]) -> bytes:
    """Same document as /report/{token}; pairs never split across pages; no prices in 'What we did'."""
    from html import escape as _e
    d = lambda s: _fmt_date(s, "")
    img = lambda u: f"<img src='{_e(u or '')}' style='width:100%;height:150px;object-fit:cover;border-radius:6px'/>"
    b = r.get("business") or {}
    out = [(f"<div style='background:#34295E;color:#fff;border-radius:12px;padding:26px 28px;margin-bottom:22px'><div style='font-size:10px;letter-spacing:.12em;text-transform:uppercase;opacity:.75'>Completion report · {_e(r.get('estimate_number') or '')}</div><h1 style='margin:8px 0 10px;font-size:26px'>Your {_e(r.get('job_title') or r.get('job') or 'job')} is finished.</h1><div style='opacity:.9;font-size:13px'>Thank you for having us at {_e(r.get('address') or '')}. Here is what we did, how it looks, and how to keep it looking that way.</div>"
           f"<table style='margin-top:16px;font-size:12px;color:#fff'><tr><td style='padding-right:22px'><div style='font-size:9px;opacity:.7;text-transform:uppercase'>Client</div>{_e(r.get('client') or '')}</td><td style='padding-right:22px'><div style='font-size:9px;opacity:.7;text-transform:uppercase'>Started</div>{d(r.get('started'))}</td><td style='padding-right:22px'><div style='font-size:9px;opacity:.7;text-transform:uppercase'>Finished</div>{d(r.get('finished'))}{(' · ' + str(r['days']) + ' days') if r.get('days') else ''}</td><td><div style='font-size:9px;opacity:.7;text-transform:uppercase'>Your crew</div>{_e(', '.join(r.get('crew') or []) or '—')}</td></tr></table></div>")]
    h2 = lambda t, sub="": f"<h2 style='font-size:18px;margin:22px 0 4px'>{t}</h2>" + (f"<div style='font-size:12px;color:#6B6660;margin-bottom:10px'>{sub}</div>" if sub else "")
    if r.get("areas"):
        out.append(h2("What we did", "Room by room, as quoted plus the changes you approved along the way.") + "<table style='width:100%;font-size:12px'><tr>" + "".join(f"<td style='vertical-align:top;width:50%;padding:0 10px 10px 0'><b>{a['n']}. {_e(a['name'] or '')}</b><ul style='margin:4px 0 0 16px;padding:0'>" + "".join(f"<li>{_e(x)}</li>" for x in a["lines"]) + "</ul></td>" + ("</tr><tr>" if a["n"] % 2 == 0 else "") for a in r["areas"]) + "</tr></table>")
    if r.get("pairs"):
        out.append(h2("Before &amp; after") + "".join(f"<table style='width:100%;page-break-inside:avoid;break-inside:avoid;margin-bottom:12px'><tr><td style='width:50%;padding-right:6px'><div style='font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:#6B6660'>Before</div>{img(x['before']['url'])}</td><td style='width:50%;padding-left:6px'><div style='font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:#1C8A4B'>After</div>{img(x['after']['url'])}</td></tr><tr><td colspan='2' style='font-size:11.5px;color:#6B6660;padding-top:4px'>{_e(x['before'].get('area') or x['before']['name'] or '')} · {d(x['before'].get('at'))} → {d(x['after'].get('at'))}</td></tr></table>" for x in r["pairs"]))
    if r.get("more"):
        out.append(h2("More of the finished work") + "<table style='width:100%'><tr>" + "".join(f"<td style='width:33%;padding:4px;vertical-align:top;font-size:11px'>{img(x['url'])}<div>{_e(x['name'] or '')}</div></td>" + ("</tr><tr>" if (i + 1) % 3 == 0 else "") for i, x in enumerate(r["more"])) + "</tr></table>")
    if r.get("variations"):
        out.append(h2("Changes along the way", "Work you approved after the quote. Already included in your invoice.") + "".join(f"<div style='display:flex;justify-content:space-between;font-size:12px;padding:6px 0;border-bottom:1px solid #eee'><span><b>{_e(v['title'] or '')}</b> · Approved {d(v.get('approved_at'))}</span><span>{_money(v.get('price'))}</span></div>" for v in r["variations"]))
    if r.get("warranty"):
        w = r["warranty"]
        out.append(h2("Warranty &amp; looking after your paintwork") + f"<p style='font-size:12px'>{_e(w['text'])}</p><ul style='font-size:12px'>" + "".join(f"<li>{_e(c)}</li>" for c in w["care"]) + "</ul>" + ("<div style='font-size:12px'><b>Colours used</b><table style='font-size:11.5px;margin-top:4px'>" + "".join(f"<tr><td><span style='display:inline-block;width:12px;height:12px;border-radius:6px;background:{_e(c.get('hex') or '#C9C4DA')};border:1px solid #ccc'></span></td><td style='padding:2px 8px'><b>{_e(c['name'])}</b></td><td style='color:#6B6660'>{_e(', '.join(c.get('where') or []))}</td></tr>" for c in w["colours"]) + "</table></div>" if w.get("colours") else ""))
    if r.get("invoice"):
        m = r["invoice"]
        out.append(h2("Your invoice") + f"<table style='font-size:13px'><tr><td style='padding-right:30px'><div style='font-size:9px;color:#6B6660;text-transform:uppercase'>Total</div>{_money(m['total'])}</td><td style='padding-right:30px'><div style='font-size:9px;color:#6B6660;text-transform:uppercase'>Paid</div>{_money(m['paid'])}</td><td><div style='font-size:9px;color:#6B6660;text-transform:uppercase'>Balance</div>{_money(m['balance'])}</td></tr></table>")
    if r.get("review") and r["review"].get("url"):
        v = r["review"]
        out.append(h2("How did we do?") + f"<p style='font-size:12px'>A short Google review helps other {_e(v.get('suburb') or 'local')} families find a painter they can trust. It takes a minute. <a href='{_e(v['url'])}'>Leave a review</a></p><p style='font-size:12px'>Anything not right? Reply to this email or call {_e(v.get('phone') or b.get('phone') or '')} — we will come back and fix it.</p>")
    out.append(f"<div style='margin-top:26px;padding-top:12px;border-top:1px solid #ddd;font-size:11.5px;color:#6B6660'>Prepared by {_e(b.get('owner') or '')}, {d(r.get('prepared'))}<br/>{_e(b.get('name') or '')}{(' · ABN ' + _e(b['abn'])) if b.get('abn') else ''}{(' · ' + _e(b['address'])) if b.get('address') else ''}{(' · ' + _e(b['phone'])) if b.get('phone') else ''}{(' · ' + _e(b['email'])) if b.get('email') else ''}</div>")
    return _render("".join(out), "#34295E")


def render_daily_reports_pdf(reports: list[dict[str, Any]], business: dict[str, Any], tz: Any, with_photos: bool = True) -> bytes:
    """Round 19 §5 — one page per report in date order; business header from Settings › Documents; drawer sections; photos 3-up."""
    from services.daily_report_text import parse_report
    accent = business.get("pdf_accent_color") or "#4B3E86"
    bname = _esc(business.get("business_name") or "Painting Contractor")
    bits = " · ".join(_esc(b) for b in [business.get("abn") and f"ABN {business['abn']}", business.get("address"), business.get("phone"), business.get("email")] if b)
    logo = f"<img class='logo' src='{_esc(business['logo_url'])}'/>" if business.get("logo_url") else ""
    sec = lambda title, inner: f"<div class='tag' style='margin-top:14px'>{_esc(title)}</div><div style='font-size:12px;line-height:1.5'>{inner}</div>"
    ol = lambda items, empty: ("<ol style='margin:2px 0 0 18px;padding:0'>" + "".join(f"<li>{_esc(x)}</li>" for x in items) + "</ol>") if items else f"<span style='color:#9B968A'>{empty}</span>"
    pages = []
    for i, r in enumerate(reports):
        p = parse_report(r.get("tasks_completed"), r.get("issues_notes"))
        d = datetime.fromisoformat(str(r["submitted_at"]))
        local = (d if d.tzinfo else d.replace(tzinfo=UTC)).astimezone(tz)
        hours = "Not given" if r.get("hours_worked") is None else f"{r['hours_worked']:g} h"
        chk = "".join(f"<tr><td style='padding:3px 10px 3px 0'>{_esc(c['label'])}</td><td style='font-weight:600;color:{'#1C8A4B' if c['value']=='yes' else '#C6382E' if c['value']=='no' else '#6B675F'}'>{'Yes' if c['value']=='yes' else 'No' if c['value']=='no' else 'N/A'}</td></tr>" for c in p["checklist"])
        team = "".join(f"<div><b>{_esc(t['name'])}</b>{(' · ' + _esc(t['task'])) if t['task'] else ''}</div>" for t in p["team"]) or "<span style='color:#9B968A'>Not filled in.</span>"
        flag = f"<div style='border:1px solid #F3D2CF;background:#FBEAEA;color:#C6382E;border-radius:8px;padding:8px 10px;font-size:12px;margin-top:10px'><b>Flagged</b> — {_esc(r.get('issues_notes') or 'Flagged by you for follow-up.')}</div>" if r.get("flagged") else ""
        photos = r.get("photos") or []
        shots = ""
        if with_photos and photos:
            cells = "".join(f"<td style='width:33%;padding:4px'><img src='{_esc(u)}' style='width:100%;height:150px;object-fit:cover;border-radius:6px'/></td>" + ("</tr><tr>" if (k + 1) % 3 == 0 else "") for k, u in enumerate(photos))
            shots = sec(f"Photos · {len(photos)}", f"<table style='width:100%;border-collapse:collapse'><tr>{cells}</tr></table>")
        fb = sec("Your feedback", f"{_esc(r['admin_feedback'])}<div style='color:#6B675F;font-size:11px;margin-top:2px'>{_esc(r.get('feedback_by') or '')} · {_fmt_date(r.get('feedback_at'))}</div>") if r.get("admin_feedback") else ""
        pages.append(f"""
<div style='{'page-break-before:always;' if i else ''}'>
  <div class='hdr'><div>{logo}<h1>{bname}</h1><p class='bl'>{bits}</p></div>
    <div class='doc'><p class='title'>DAILY REPORT</p><div class='kv'><b>Site</b><span>{_esc(r.get('job_site') or '')}</span></div><div class='kv'><b>Crew</b><span>{_esc(r.get('employee_name') or '')}</span></div><div class='kv'><b>Filed</b><span>{local.strftime('%a %-d %b %Y, %-I:%M %p').replace('AM', 'am').replace('PM', 'pm')}</span></div><div class='kv'><b>Ref</b><span>{_esc(str(r.get('id') or '')[:8].upper())}</span></div></div></div>
  <table style='width:100%;font-size:12px;margin-top:6px'><tr>
    <td style='padding-right:24px'><div style='font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:#6B675F'>Project</div>{_esc(r.get('project_name') or 'Not linked')}</td>
    <td style='padding-right:24px'><div style='font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:#6B675F'>Hours</div>{hours}</td>
    <td><div style='font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:#6B675F'>Weather</div>{_esc(', '.join(p['weather']) or 'Not given')}</td></tr></table>
  {flag}
  {sec('Tasks completed', ol(p['done'], 'Nothing listed.'))}
  {sec('Team on site', team)}
  {sec('Tomorrow', ol(p['tomorrow'], 'Nothing listed.'))}
  {sec('End-of-day checklist', f"<table style='font-size:12px'>{chk}</table>" if chk else "<span style='color:#9B968A'>Not filled in.</span>")}
  {shots}
  {sec('Notes', _esc(p['notes'])) if p['notes'] else ''}
  {fb}
</div>""")
    return _render("".join(pages), accent)


def crew_quote_pages(estimate: dict[str, Any], business_profile: dict[str, Any]) -> list[dict[str, Any]]:
    """The crew's copy of the quote as page pictures (780 px wide): no text leaves the server. The last page ends under its last line."""
    import base64
    import io

    import pypdfium2
    from PIL import ImageChops

    src, out = pypdfium2.PdfDocument(render_estimate_pdf(estimate, business_profile, crew=True)), []
    try:
        for i in range(len(src)):
            im = src[i].render(scale=780 / src[i].get_size()[0]).to_pil().convert("RGB")
            if i == len(src) - 1:
                box = ImageChops.invert(im.convert("L")).getbbox()
                im = im.crop((0, 0, im.width, min(im.height, (box[3] if box else im.height) + 48)))
            buf = io.BytesIO()
            im.quantize(128).save(buf, "PNG", optimize=True)
            out.append({"src": "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode(), "w": im.width, "h": im.height})
    finally:
        src.close()
    return out


def locked_copy(pdf: bytes, dpi: int = 150) -> bytes:
    """The same pages as pictures, with no text in the file — the copy a crew member receives. Same page count and page size."""
    import io

    import pypdfium2

    src = pypdfium2.PdfDocument(pdf)
    try:
        pages = [src[i].render(scale=dpi / 72).to_pil().convert("RGB") for i in range(len(src))]
        w_pt, h_pt = src[0].get_size() if pages else (0, 0)
    finally:
        src.close()
    if not pages:
        raise ValueError("no pages")
    for p in pages:
        if p.convert("L").getextrema()[0] > 250:
            raise ValueError("a page came out blank")
    out = io.BytesIO()
    pages[0].save(out, "PDF", save_all=True, append_images=pages[1:], dpi=(pages[0].width * 72 / w_pt, pages[0].height * 72 / h_pt), quality=75)  # the first page's own size, to the point
    for p in pages:
        p.close()
    return out.getvalue()
