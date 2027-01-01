"""Prototype of the crew copy inside services/pdf.py itself: render_estimate_pdf(..., crew=True) = the same document, no money, no client phone or email."""
import sys
P=sys.argv[1]; s=open(P).read()
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:100]); s=s.replace(a,b)
# one switch, set for the length of one render
sub("# ─── Sections ─","_CREW: ContextVar[bool] = ContextVar('pdf_crew', default=False)  # the crew's copy: no money, no client phone or email\n\n\n# ─── Sections ─")
sub("import re\n","import re\nfrom contextvars import ContextVar\n")
sub('for k in ("clientAddress", "clientPhone", "clientEmail") if','for k in (("clientAddress",) if _CREW.get() else ("clientAddress", "clientPhone", "clientEmail")) if')
sub("""    return (f"{tr}<td class='{cls}'>{prefix}{name}{tag}{sub_html}</td>"
            f"<td class='c'>{_esc(qty)}</td><td class='c'>{unit}</td>\"""","""    if _CREW.get():
        return f"{tr}<td class='{cls}'>{prefix}{name}{tag}{sub_html}</td><td class='c'>{_esc(qty)}</td><td class='c'>{unit}</td></tr>"
    return (f"{tr}<td class='{cls}'>{prefix}{name}{tag}{sub_html}</td>"
            f"<td class='c'>{_esc(qty)}</td><td class='c'>{unit}</td>\"""")
H="<thead><tr><th style='width:46%'>DESCRIPTION</th><th class='c' style='width:10%'>QTY</th><th class='c' style='width:10%'>UNIT</th><th class='r' style='width:16%'>RATE</th><th class='r' style='width:18%'>AMOUNT</th></tr></thead>"
assert s.count(H)==2
s=s.replace('    head = "'+H+'"','    head = _items_head()').replace("        "+H,"        {_items_head()}")
sub("def _table(title: str,",'''def _items_head() -> str:
    if _CREW.get():
        return "<thead><tr><th style='width:72%'>DESCRIPTION</th><th class='c' style='width:14%'>QTY</th><th class='c' style='width:14%'>UNIT</th></tr></thead>"
    return "'''+H+'''"


def _table(title: str,''')
sub('pl = estimate.get("paint_line") if estimate.get("paint_charge") else None','pl = estimate.get("paint_line") if estimate.get("paint_charge") and not _CREW.get() else None')
sub("""def _approved_variations(estimate: dict[str, Any]) -> str:""","""def _variations_crew(b: dict[str, Any]) -> str:
    rows = "".join(f"<tr><td class='nm'>{_esc(i['title'])}" + (f"<span class='sub'>{_esc(' · '.join(i['line_names']))}</span>" if i.get("line_names") else "")
                   + f"</td><td>{_esc(i.get('area') or 'Whole job')}</td><td style='white-space:nowrap'>{_fmt_date(i.get('approved_at'))}</td></tr>" for i in b["items"])
    return f"<div class='section'><div class='tbl-title'>APPROVED VARIATIONS</div><table class='items'><thead><tr><th style='width:56%'>VARIATION</th><th>AREA</th><th>APPROVED</th></tr></thead><tbody>{rows}</tbody></table></div>"


def _approved_variations(estimate: dict[str, Any]) -> str:""")
sub("""    if not b or not b.get("items"):
        return ""
    td =""","""    if not b or not b.get("items"):
        return ""
    if _CREW.get():
        return _variations_crew(b)
    td =""")
sub("def render_estimate_pdf(estimate: dict[str, Any], business_profile: dict[str, Any]) -> bytes:","def render_estimate_pdf(estimate: dict[str, Any], business_profile: dict[str, Any], crew: bool = False, page_css: str = '') -> bytes:")
sub("""        "total": lambda: _totals(estimate, business_profile, beside_terms=beside) + _approved_variations(estimate),""","""        "total": lambda: ("" if crew else _totals(estimate, business_profile, beside_terms=beside)) + _approved_variations(estimate),""")
sub("""        "payment-bank": lambda: "" if beside else""","""        "payment-bank": lambda: "" if beside or crew else""")
sub("""    body = "".join(renderers[s["id"]]() for s in sections if s["enabled"])
    return _render(_renumber_sections(body), accent)""","""    tok = _CREW.set(crew)
    try:
        body = "".join(renderers[s["id"]]() for s in sections if s["enabled"])
    finally:
        _CREW.reset(tok)
    return _render((f"<style>{page_css}</style>" if page_css else "") + _renumber_sections(body), accent)""")
# an optional item the client did not choose is never mistaken for work to do
sub("""tag = "<span class='opt added'>Optional · added</span>" if added else "<span class='opt'>Optional</span>" if opt else """"","""tag = "<span class='opt added'>Optional · added</span>" if added else f"<span class='opt'>Optional{' · not chosen' if _CREW.get() else ''}</span>" if opt else """"")
sub("<td class='nm' colspan='4' style='font-weight:700;padding-top:18px;'>","<td class='nm' colspan='{2 if _CREW.get() else 4}' style='font-weight:700;padding-top:18px;'>")
sub("<tr class='areanote'><td colspan='5'>","<tr class='areanote'><td colspan='{3 if _CREW.get() else 5}'>")
open(P,'w').write(s)
