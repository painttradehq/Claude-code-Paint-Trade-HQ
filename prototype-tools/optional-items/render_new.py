"""The proposed PDF: optional items sit in their own area (marked OPTIONAL, '+ $x', not in the area's money), the separate
Optional extras table goes, and the totals show the optional items' sum and the total if all are added."""
import stubs, sys
import services.pdf as P
from sample import ESTIMATE, BUSINESS
_orig_row, _orig_totals, _orig_css = P._row, P._totals, P._css
esc, money = P._esc, P._money

def is_open_option(r): return bool(r.get("optional")) and not r.get("chosen")

def _row(li):
    if not li.get("optional"):
        return _orig_row(li)
    html = _orig_row(li)
    name = esc(li.get("name") or "Item")
    tag = "<span class='opt'>Optional</span>" if is_open_option(li) else "<span class='opt added'>Optional · added</span>"
    html = html.replace(f"{name}<span class='sub'>", f"{name}{tag}<span class='sub'>", 1) if f"{name}<span class='sub'>" in html else html.replace(f"{name}</td>", f"{name}{tag}</td>", 1)
    if is_open_option(li):
        html = html.replace("<tr>", "<tr class='optrow'>", 1)
        amt = money(li.get("total") or 0)
        html = html[::-1].replace(f"<td class='r'>{amt}</td>"[::-1], f"<td class='r'>+ {amt}</td>"[::-1], 1)[::-1]
    return html
P._row = _row

def _cost_breakdown(estimate):
    rows = P._rows(estimate)
    labour = [r for r in rows if r.get("kind") != "material"]
    materials = [r for r in rows if r.get("kind") == "material"]
    from services.estimate_lines import note_only_zones
    zones = estimate["_note_zones"] if estimate.get("_note_zones") is not None else note_only_zones(estimate)
    head = "<thead><tr><th style='width:46%'>DESCRIPTION</th><th class='c' style='width:10%'>QTY</th><th class='c' style='width:10%'>UNIT</th><th class='r' style='width:16%'>RATE</th><th class='r' style='width:18%'>AMOUNT</th></tr></thead>"
    note = ("<div class='sub optnote'>Items marked <span class='opt'>Optional</span> are not included in the total. "
            "Tick any you would like on the online quote, or tell us when you accept.</div>") if any(is_open_option(r) for r in rows) else ""
    lab = f"<div class='section'><div class='tbl-title'>WHAT WE WILL DO</div><table class='items'>{head}<tbody>{P._grouped_labour(labour, zones)}</tbody></table></div>" if (labour or zones) else ""
    return lab + P._table("Materials supplied", materials) + note + P._products_colours(estimate)
P._cost_breakdown = _cost_breakdown

def _totals(estimate, business):
    html = _orig_totals(estimate, business)
    opts = [r for r in P._rows(estimate) if is_open_option(r)]
    if not opts:
        return html
    s = round(sum(float(r.get("total") or 0) for r in opts), 2)
    # the total if every optional item is added: the same sums with all of them in (no discount in this sample; GST on top)
    sub = float(estimate.get("subtotal") or 0) + s
    tax = estimate.get("tax") or {}
    rate = float(tax.get("rate") or 10)
    all_in = round(sub * (1 + rate / 100), 2) if not tax.get("inclusive") else round(sub, 2)
    n = len(opts)
    block = (f"<div class='optsum'><div class='row'><span>Optional items, not included · {n} item{'s' if n != 1 else ''}"
             f"{'' if tax.get('inclusive') else ' (excl. GST)'}</span><span class='v'>+ {money(s)}</span></div>"
             f"<div class='row incl'><span>Total if all are added (incl. GST)</span><span class='v'>{money(all_in)}</span></div></div>")
    i = html.rfind("</div></div>")
    return html[:i] + block + html[i:]
P._totals = _totals

def _css(accent):
    return _orig_css(accent) + f"""
.opt {{ display: inline-block; margin-left: 6px; padding: 0 5px; border: 1px solid #D8D3C7; border-radius: 4px; font-size: 7.5px; font-weight: 700; letter-spacing: .6px; text-transform: uppercase; color: {P.PAPER_MUTED}; vertical-align: 1px; line-height: 12px; }}
.opt.added {{ border-color: {P._rgba(accent, 0.35)}; color: {accent}; }}
table.items tr.optrow td.r {{ color: {P.PAPER_MUTED}; font-weight: 500; }}
.optnote {{ margin: -6px 0 14px; color: {P.PAPER_MUTED}; font-size: 9.5px; }}
.optnote .opt {{ margin-left: 0; }}
.totals .optsum {{ margin-top: 8px; border: 1px dashed {P.PAPER_RULE}; border-radius: 8px; padding: 2px 0; }}
.totals .optsum .row {{ border-bottom: none; }}
"""
P._css = _css
P._render = lambda body, accent: f"<!doctype html><html><head><meta charset='utf-8'><style>{P._css(accent)}</style></head><body>{body}</body></html>"
P._blobs.inline_blob_urls_sync = lambda s: s
html = P.render_estimate_pdf(dict(ESTIMATE), dict(BUSINESS))
open(sys.argv[1], "w").write(html)
print(len(html), "optional-extras-table:", "OPTIONAL EXTRAS" in html)
