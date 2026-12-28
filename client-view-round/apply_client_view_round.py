#!/usr/bin/env python3
"""Client view round (Josh, 28 Dec): turns today's ClientDoc.tsx and InvoiceDoc.tsx (GitHub main 2fdd17f) into the
final files Josh approved. Run from /app:  python3 apply_client_view_round.py
Every edit must match exactly once (or the stated number of times); the script stops on the first miss and writes nothing.
At the end both files must have the sha256 below, or nothing is written."""
import hashlib, re, sys

CD = 'frontend/components/estimate/v2/ClientDoc.tsx'
INV = 'frontend/components/invoice/v2/InvoiceDoc.tsx'
WANT = {CD: 'c13fceaeb8d7bc99f4faaded873b17a67b2f55fc0482e43f338402465ca03fe5',
        INV: '67f30510c770b367c3ef6ce195b0b460e8c3abf1ef38501ad3b8e0253d9b830b'}


def rep(t, a, b, n=1):
    c = t.count(a)
    if c != n:
        sys.exit(f'STOP: expected {n} of {a[:90]!r}, found {c}')
    return t.replace(a, b)


def client_doc(t):
    # section headings, line rows, line notes
    t = rep(t, "padding: '0 0 6px', margin: '26px 0 6px'", "padding: '0 0 6px', margin: '52px 0 6px'")
    t = rep(t, "const td: React.CSSProperties = { padding: '9px 6px',", "const td: React.CSSProperties = { padding: '15px 6px',")
    t = rep(t, "<div style={{ fontSize: 12, color: C.textSecondary, marginTop: 2, whiteSpace: 'pre-line' }}>{t}</div>",
            "<div style={{ fontSize: 12, color: C.textSecondary, marginTop: 5, lineHeight: '18px', whiteSpace: 'pre-line' }}>{t}</div>")
    # the top: same layout, more space; words
    t = rep(t, "      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, borderBottom: `1px solid ${C.border}`, paddingBottom: 16 }}>",
            "      {/* Client view round (Josh, 28 Dec) — the top keeps its layout with more space; on a phone About us puts its words above the stat tiles */}\n"
            "      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, borderBottom: `1px solid ${C.border}`, paddingTop: 6, paddingBottom: 28 }}>")
    t = rep(t, "display: 'block', marginBottom: 8, objectFit: 'contain'", "display: 'block', marginBottom: 20, objectFit: 'contain'")
    t = rep(t, "<div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: '18px' }}>", "<div style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: '22px', marginTop: 6 }}>")
    t = rep(t, "? 'REVISED QUOTE' : 'QUOTE'}", "? 'REVISED ESTIMATE' : 'ESTIMATE'}")
    t = rep(t, "[['Quote #', est.estimate_number]", "[['Estimate #', est.estimate_number]")
    t = rep(t, "<div key={k as string} style={{ fontSize: 12.5, color: C.textSecondary }}>", "<div key={k as string} style={{ fontSize: 12.5, color: C.textSecondary, lineHeight: '22px' }}>")
    t = rep(t, "gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 18, marginTop: 22 }}>", "gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24, marginTop: 32 }}>")
    t = rep(t, "<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>", "<div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>")
    t = rep(t, "background: C.sunken, borderRadius: 8, padding: '10px 12px' }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 15 }}>",
            "background: C.sunken, borderRadius: 8, padding: '14px 16px' }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 15, overflowWrap: 'anywhere' }}>")
    t = rep(t, "gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginTop: 22 }}>", "gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16, marginTop: 32 }}>")
    t = rep(t, "<div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 14 }}>", "<div style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 18 }}>")
    t = rep(t, "style={{ background: C.sunken, borderRadius: 10, padding: 14 }}>", "style={{ background: C.sunken, borderRadius: 10, padding: 18 }}>")
    # Scope of work, rooms, room notes
    t = rep(t, '<H t="What we will do" right={money(labour.reduce((s, r) => s + r.total, 0))} />', '<H t="Scope of work" />')
    t = rep(t, "<Table rows={sectionsList.flatMap((g) => {", "<Table rows={sectionsList.flatMap((g, gi) => {")
    t = rep(t, "doc-area-${g.key}`}><td colSpan={4} style={{ ...td, paddingTop: 14 }}>", "doc-area-${g.key}`}><td colSpan={4} style={{ ...td, paddingTop: gi ? 46 : 22 }}>")
    t = rep(t, "{f.area_note && <div data-testid={`doc-area-note-${g.key}`} style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 3, whiteSpace: 'pre-line' }}>{f.area_note}</div>}", "")
    t = rep(t, "</tr>, ...g.rows.map(row)]; })} />",
            "</tr>, ...g.rows.map(row), ...(f.area_note ? [<tr key={`${g.key}-note`} data-testid={`doc-area-note-${g.key}`}><td colSpan={5} style={{ ...td, paddingTop: 12, paddingBottom: 16 }}><div style={{ background: C.sunken, borderRadius: 8, padding: '10px 14px' }}><div style={{ ...th, border: 'none', padding: 0, marginBottom: 3 }}>Note</div><div style={{ fontSize: 12.5, lineHeight: '18px', color: C.textSecondary, whiteSpace: 'pre-line' }}>{f.area_note}</div></div></td></tr>] : [])]; })} />  {/* Client view round — a room's note sits under its lines, in its own box */}")
    # the "Items marked Optional …" line goes
    m = re.findall(r"\n\s*\{extras\.length > 0 && <div data-testid=\"doc-optional-note\".*?</div>\}", t)
    if len(m) != 1:
        sys.exit(f'STOP: expected 1 optional-note line, found {len(m)}')
    t = t.replace(m[0], '')
    t = rep(t, "data-testid=\"doc-disclosures\" style={{ marginTop: 26", "data-testid=\"doc-disclosures\" style={{ marginTop: 52")
    # Payment terms beside the totals, as one box; the old Payment terms block goes
    L = t.split('\n')
    i = [k for k, l in enumerate(L) if l == "      <div data-testid=\"doc-totals\" style={{ marginTop: 26, marginLeft: 'auto', maxWidth: 340, fontSize: 13.5 }}>"]
    if len(i) != 1:
        sys.exit('STOP: doc-totals line not found once')
    i = i[0]
    j = next(k for k in range(i + 1, len(L)) if L[k] == '      </div>')
    L[j] = '      </div>\n      </div>'
    L[i] = ("      {/* Client view round — Payment terms sit beside the totals, as one box */}\n"
            "      <div data-testid=\"doc-money\" style={on('payment-bank') && milestones.length > 0 ? { display: 'flex', flexWrap: 'wrap-reverse', alignItems: 'stretch', gap: 1, background: C.border, border: `1px solid ${C.border}`, borderRadius: 12, overflow: 'hidden', marginTop: 52 } : { display: 'flex', marginTop: 52 }}>  {/* one box: Payment terms | totals, a line between; on a phone the totals come first */}\n"
            "        {on('payment-bank') && milestones.length > 0 && <div data-testid=\"doc-payment-terms\" style={{ flex: '1 1 260px', background: '#fff', padding: '18px 20px' }}><div style={{ ...th, border: 'none', padding: 0, marginBottom: 8 }}>Payment terms</div>{milestones.map((m: any, i: number) => <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, padding: '5px 0', borderTop: i ? `1px solid ${C.border}` : 'none' }}><span>{m.label}</span><span style={{ ...R, whiteSpace: 'nowrap' }}><span style={{ color: C.textMuted }}>{m.pct}%</span>&nbsp;&nbsp;{money((doc.total * Number(m.pct)) / 100)}</span></div>)}</div>}\n"
            "      <div data-testid=\"doc-totals\" style={on('payment-bank') && milestones.length > 0 ? { flex: '1 1 300px', background: '#fff', padding: '18px 20px', fontSize: 13.5 } : { flex: '0 1 340px', marginLeft: 'auto', fontSize: 13.5 }}>")
    old = [k for k, l in enumerate(L) if l.startswith("      {on('payment-bank') && <div style={{ display: 'grid'")]
    if len(old) != 1:
        sys.exit('STOP: old Payment terms block not found once')
    del L[old[0]]
    t = '\n'.join(L)
    # words
    t = rep(t, "<span>Quote as accepted</span>", "<span>Estimate as accepted</span>")
    t = rep(t, "'Thank you for the opportunity to quote.'", "'Thank you for the opportunity to provide this estimate.'")
    return t


def invoice_doc(t):
    pairs = [("padding: '9px 4px'", "padding: '15px 4px'", 5), ("padding: '8px 4px'", "padding: '12px 4px'", 5), ("padding: '5px 4px'", "padding: '8px 4px'", 2),
             ("padding: '7px 4px'", "padding: '10px 4px'", 1), ("marginTop: 18 }}", "marginTop: 44 }}", 4),
             ("padding: '10px 12px', marginTop: 8", "padding: '14px 16px', marginTop: 14", 2),
             ("lineHeight: 1.6 }}", "lineHeight: 1.85, marginTop: 6 }}", 1), ("lineHeight: 1.7 }}", "lineHeight: 1.9 }}", 1), ("marginTop: 16 }}", "marginTop: 30 }}", 2),
             ("marginTop: 22 }}", "marginTop: 52 }}", 1), ("padding: '12px 14px', marginTop: 14", "padding: '16px 18px', marginTop: 20", 1), ("margin: '14px 0'", "margin: '24px 0'", 1),
             ("marginTop: 28, borderTop: `1px solid ${C.border}`, paddingTop: 16", "marginTop: 52, borderTop: `1px solid ${C.border}`, paddingTop: 24", 1),
             ("gap: 10, marginTop: 10", "gap: 12, marginTop: 14", 1), ("...card, padding: 14", "...card, padding: 18", 1), ("marginBottom: 6 };", "marginBottom: 10 };", 1),
             ("padding: '12px 14px', fontSize: 13, lineHeight: 1.5", "padding: '18px', fontSize: 13, lineHeight: 1.65", 1), ("gap: 12, flexDirection", "gap: 16, flexDirection", 1),
             ("paddingBottom: 16 }}>", "paddingTop: 6, paddingBottom: 28 }}>", 1), ("marginBottom: 8, objectFit", "marginBottom: 20, objectFit", 1)]
    for a, b, n in pairs:
        t = rep(t, a, b, n)
    t = rep(t, "import React from 'react';", "import React from 'react';\n// Client view round (Josh, 28 Dec: \"keep the layout just give more gap to all elements\") — same layout, more space throughout")
    return t


out = {}
for path, fn in ((CD, client_doc), (INV, invoice_doc)):
    new = fn(open(path).read())
    got = hashlib.sha256(new.encode()).hexdigest()
    if got != WANT[path]:
        sys.exit(f'STOP: {path} would have sha256 {got}, expected {WANT[path]} — nothing written')
    out[path] = new
for path, new in out.items():
    open(path, 'w').write(new)
    print('written', path, WANT[path])
