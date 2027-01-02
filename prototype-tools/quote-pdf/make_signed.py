"""Item 7 — the client's signature on the accepted quote PDF. Writes the New services/pdf.py by exact edits to the app's own file.
usage: python3 make_signed.py <backend dir> [--final <out dir>]
  writes <backend>/services/pdf_signed.py (the preview imports it beside today's services/pdf.py),
  and with --final the same text as <out dir>/backend/services/pdf.py (what goes to Emergent)."""
import os
import sys

BE = sys.argv[1]
FINAL = sys.argv[sys.argv.index('--final') + 1] if '--final' in sys.argv else None
s = open(f'{BE}/services/pdf.py').read()


def edit(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)


# the look: two signature blocks side by side, each over a rule, then the name and one grey line
edit(".thanks .sub {{ color: {PAPER_MUTED}; font-size: 10.5px; margin-top: 4px; }}\n",
     ".thanks .sub {{ color: {PAPER_MUTED}; font-size: 10.5px; margin-top: 4px; }}\n"
     "/* Item 7 (Jan 2027) — Signed and accepted: the client's signature, and the owner's saved one beside it */\n"
     ".signed .sg {{ display: flex; gap: 36px; margin-top: 10px; }}\n"
     ".signed .sgc {{ width: 240px; }}\n"
     ".signed .sgi {{ height: 64px; display: flex; align-items: flex-end; border-bottom: 1px solid {PAPER_INK}; padding-bottom: 4px; }}\n"
     ".signed .sgi img {{ max-height: 58px; max-width: 220px; }}\n"
     ".signed .sgn {{ font-size: 11px; font-weight: 700; margin-top: 5px; }}\n"
     ".signed .sgm {{ color: {PAPER_MUTED}; font-size: 9.5px; margin-top: 1px; }}\n"
     ".signed .sgt {{ color: {PAPER_MUTED}; font-size: 9.5px; margin: 10px 0 0; }}\n")

# the block itself, after the footer helper
edit("def _rating_cards(business: dict[str, Any], accent: str) -> str:",
     '''def _signed_at(iso: Any, tz_name: str | None) -> str:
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


def _rating_cards(business: dict[str, Any], accent: str) -> str:''')

# where it goes: just before the thank-you footer (or last, when the footer is switched off); never on the crew's copy
edit('''    tok = _CREW.set(crew)
    try:
        body = "".join(renderers[s["id"]]() for s in sections if s["enabled"])
    finally:
        _CREW.reset(tok)
    return _render(_renumber_sections(body), accent, _CREW_CSS if crew else "")''',
     '''    tok = _CREW.set(crew)
    try:
        parts = [(s["id"], renderers[s["id"]]()) for s in sections if s["enabled"]]
    finally:
        _CREW.reset(tok)
    signed = "" if crew else _signed(estimate, business_profile)  # Item 7 — the signing record, before the thank-you footer
    if signed:
        parts.insert(next((i for i, (sid, _) in enumerate(parts) if sid == "footer"), len(parts)), ("signed", signed))
    body = "".join(h for _, h in parts)
    return _render(_renumber_sections(body), accent, _CREW_CSS if crew else "")''')

open(f'{BE}/services/pdf_signed.py', 'w').write(s)
if FINAL:
    os.makedirs(f'{FINAL}/backend/services', exist_ok=True)
    open(f'{FINAL}/backend/services/pdf.py', 'w').write(s)
print('ok')
