"""From today's list pages (GitHub main), write the variants beside them, by exact edits that stop if a page doesn't match.
Usage: python3 make_variants.py <frontend root>

  app/admin/estimates.notiles.tsx    the three tiles out (desktop and phone); nothing else
  app/admin/estimates.phonedrop.tsx  the same + on a phone the status tabs become one dropdown beside Needs attention
  app/admin/invoices.notiles.tsx     the three numbers out completely (desktop and phone); the line under the title as today
  app/admin/invoices.notilesdrop.tsx the same + the phone dropdown
  app/admin/projects.new.tsx         the three tiles out, the new Business performance section, the job cards trimmed
  app/admin/projects.newdrop.tsx     the same + the phone dropdown
and copies components/lists/StatusSelect.tsx and components/project/BusinessPerformance.tsx (from ./components)."""
import os, shutil, sys

root = sys.argv[1].rstrip('/')
here = os.path.dirname(os.path.abspath(__file__))
for f, d in [('StatusSelect.tsx', 'components/lists'), ('BusinessPerformance.tsx', 'components/project')]:
    shutil.copy(os.path.join(here, 'components', f), os.path.join(root, d, f))


def read(p): return open(os.path.join(root, p)).read()
def write(p, s): open(os.path.join(root, p), 'w').write(s)
def once(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:90]); return s.replace(a, b)
def cut(s, start, end_marker):
    assert s.count(start) == 1, start[:80]
    i = s.index(start); j = s.index(end_marker, i); return s[:i] + s[j:]
def block(s, start):
    """The text from `start` to the end of its closing `</View>` line (the next one at the same indent)."""
    assert s.count(start) == 1, start[:80]
    i = s.index(start); indent = start[:len(start) - len(start.lstrip())]
    j = s.index('\n' + indent + '</View>', i) + len('\n' + indent + '</View>')
    return i, j


# ---------- estimates
s = read('app/admin/estimates.tsx')
a = s
if 'estimates-stats' in a:  # before Part 6 (GitHub main 0cbe028); from 3710150 on, main has no tiles already
    a = cut(a, "        <View style={[k.stats, width < 760 && { flexDirection: 'column' }]} testID=\"estimates-stats\">", "        <View style={k.toolbar}>")
    a = cut(a, "          <View style={ph.tiles} testID=\"estimates-stats\">", "          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={ph.trow}")
assert 'estimates-stats' not in a
write('app/admin/estimates.notiles.tsx', a)
row = """          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={ph.trow} contentContainerStyle={ph.trowIn} testID="status-tabs">
            <AttentionTab tall count={attn} active={view === 'attention'} onPress={() => pick('attention')} />
            <TabSep />
            {TABS.map(([kk, l]) => <StatusTab tall key={kk} label={l} count={countFor(kk)} active={view === kk} onPress={() => { if (kk === 'archived') { router.push('/admin/archive?tab=estimates' as any); return; } pick(kk); }} />)}
          </ScrollView>
"""
drop = """          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, zIndex: 20 }} testID="status-tabs">
            <AttentionTab tall count={attn} active={view === 'attention'} onPress={() => pick('attention')} />
            <StatusSelect value={view} options={TABS.map(([kk, l]) => ({ k: kk, l, n: countFor(kk) }))} onPick={(kk) => { if (kk === 'archived') { router.push('/admin/archive?tab=estimates' as any); return; } pick(kk); }} />
          </View>
"""
imp = "import { PhoneStat, ph } from '../../components/phone/phoneRN';\n" if "import { PhoneStat, ph } from '../../components/phone/phoneRN';\n" in a else "import { ph } from '../../components/phone/phoneRN';\n"
b = once(once(a, row, drop), imp, imp + "import { StatusSelect } from '../../components/lists/StatusSelect';\n")
write('app/admin/estimates.phonedrop.tsx', b)

# ---------- invoices — the three numbers go completely (Josh, 29 Dec: "remove this from the invoice completely"); the line under the title stays
s = read('app/admin/invoices.tsx')
i, j = block(s, "        <View style={[k.stats, width < 760 && { flexDirection: 'column' }]} testID=\"invoices-stats\">")
a = s[:i] + s[j + 1:]
i, j = block(a, "          <View style={ph.tiles} testID=\"invoices-stats\">")
a = a[:i] + a[j + 1:]
assert 'invoices-stats' not in a and 'StatTile view=' not in a and 'PhoneStat view=' not in a
write('app/admin/invoices.notiles.tsx', a)
row = """          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={ph.trow} contentContainerStyle={ph.trowIn} testID="status-tabs">
            <AttentionTab tall count={attn} active={view === 'attention'} onPress={() => pick('attention')} />
            <TabSep />
            {TABS.map(([kk, l]) => <StatusTab tall key={kk} label={l} count={countFor(kk)} active={view === kk} onPress={() => pick(kk)} />)}
          </ScrollView>
"""
drop = """          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, zIndex: 20 }} testID="status-tabs">
            <AttentionTab tall count={attn} active={view === 'attention'} onPress={() => pick('attention')} />
            <StatusSelect value={view} options={TABS.map(([kk, l]) => ({ k: kk, l, n: countFor(kk) }))} onPick={(kk) => pick(kk)} />
          </View>
"""
imp = "import { ConfirmModal } from '../../components/ConfirmModal';\n"
b = once(once(a, row, drop), imp, imp + "import { StatusSelect } from '../../components/lists/StatusSelect';\n")
write('app/admin/invoices.notilesdrop.tsx', b)

# ---------- live projects
s = read('app/admin/projects.tsx')
i, j = block(s, "        <View style={[k.stats, { marginBottom: 28, gap: 18 }, width < 760 && { flexDirection: 'column' }]} testID=\"projects-stats\">")
a = s[:i] + s[j:].lstrip('\n').join(['', '']) if False else s[:i] + s[j + 1:]
i, j = block(a, "          <View style={ph.tiles} testID=\"projects-stats\">")
a = a[:i] + a[j + 1:]
assert 'projects-stats' not in a
a = once(a, "        <YearlyPerformance />", "        <BusinessPerformance />")
a = once(a, "          <YearlyPerformance phone />", "          <BusinessPerformance phone />")
a = once(a, "import { YearlyPerformance } from '../../components/project/YearlyPerformance';\n", "import { BusinessPerformance } from '../../components/project/BusinessPerformance';\n")
# job cards: address, client, date, invoicing, painters and the next step — the money, margin and cost lines go (Josh, 29 Dec)
pm_start = "      <View style={s.pm}><Text style={s.pq}>{money(m.revenue)}<Text style={s.pqs}> quoted</Text></Text>"
pm_end = "      <View style={{ marginTop: 12 }}><InvLine p={p} d={d} /></View>"
a = cut(a, pm_start, pm_end)
# more room between things, top to bottom (Josh, 29 Dec: "the elements are very close to one another please make some space in length")
for x, y in [("        <View style={[k.toolbar, { marginBottom: 22 }]}>", "        <View style={[k.toolbar, { marginBottom: 30, rowGap: 18 }]}>"),
             ("      <View style={{ marginTop: 12 }}><Act icon={dl.icon} text={dl.text} tone={dl.cls} /></View>", "      <View style={{ marginTop: 16 }}><Act icon={dl.icon} text={dl.text} tone={dl.cls} /></View>"),
             ("      <View style={{ marginTop: 12 }}><InvLine p={p} d={d} /></View>", "      <View style={{ marginTop: 16 }}><InvLine p={p} d={d} /></View>"),
             ("  colhPh: { marginTop: 18, marginBottom: 10, marginHorizontal: 2 },", "  colhPh: { marginTop: 24, marginBottom: 14, marginHorizontal: 2 },"),
             ("  pcardPh: { padding: 14, marginBottom: 10 },", "  pcardPh: { padding: 16, marginBottom: 14 },"),
             ("  colh: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14 },", "  colh: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 },"),
             ("borderRadius: 14, padding: 16, marginBottom: 18, ...web({ cursor: 'pointer'", "borderRadius: 14, padding: 18, marginBottom: 22, ...web({ cursor: 'pointer'"),
             ("  pc: { fontSize: 12, color: t.colors.textMuted, fontFamily: t.fonts.body, marginTop: 2 },", "  pc: { fontSize: 12, color: t.colors.textMuted, fontFamily: t.fonts.body, marginTop: 4 },"),
             ("  pf: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 12,", "  pf: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, paddingTop: 14,")]:
    a = once(a, x, y)
write('app/admin/projects.new.tsx', a)
row_start = "          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={ph.trow} contentContainerStyle={ph.trowIn} testID=\"projects-tabs\">"
i = a.index(row_start); j = a.index("          </ScrollView>\n", i) + len("          </ScrollView>\n")
drop = """          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, zIndex: 20 }} testID="projects-tabs">
            <AttentionTab tall count={attn.length} active={view === 'attention'} onPress={() => pick('attention')} />
            <StatusSelect value={view} options={[{ k: 'all', l: 'All', n: cur.length }, ...COLS.map((c) => ({ k: c.key, l: c.label, n: cur.filter((p) => p.status === c.key).length })), { k: 'past', l: 'Past', n: past.length }]} onPick={(kk) => pick(kk)} />
          </View>
"""
b = a[:i] + drop + a[j:]
b = once(b, "import { BusinessPerformance } from '../../components/project/BusinessPerformance';\n", "import { BusinessPerformance } from '../../components/project/BusinessPerformance';\nimport { StatusSelect } from '../../components/lists/StatusSelect';\n")
write('app/admin/projects.newdrop.tsx', b)
print('variants written')

# ---------- CRM (components/crm/v2 — plain web elements, the CRM kit)
s = read('components/crm/v2/ClientsView.tsx')
st = "      <div style={phone ? { display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 10 } : { display: 'flex', gap: 12 }} data-testid=\"clients-stats\">"
i = s.index(st); assert s.count(st) == 1
j = s.index("\n      </div>\n", i) + len("\n      </div>\n")
a = s[:i] + s[j:]                                                     # the four tiles go (Josh, 29 Dec: "crm also does not need this")
assert 'clients-stats' not in a
# no right-hand panel: a click on a client opens the client's page (Josh: "by clicking on the client list it simply should take us into the client profile page")
a = once(a, "if (c) { setSel(c); onOpened?.(); }", "if (c) { open(c); onOpened?.(); }")
a = once(a, "<ClientRowPhone key={c.id} c={c} q={q} onClick={() => setSel(c)} onOpen={() => open(c)} />", "<ClientRowPhone key={c.id} c={c} q={q} onClick={() => open(c)} onOpen={() => open(c)} />")
a = once(a, "<ClientRow key={c.id} c={c} q={q} onClick={() => setSel(c)} onOpen={() => open(c)} />", "<ClientRow key={c.id} c={c} q={q} onClick={() => open(c)} onOpen={() => open(c)} />")
a = once(a, "      {sel ? <ClientDrawer c={sel} onClose={() => setSel(null)} onOpen={() => open(sel)} onEdit={() => setForm(sel)} onMerge={() => setMerge(sel)} reload={load} say={say} /> : null}\n", "")
a = once(a, "if (created) { setSel(row); setTab('all'); }", "if (created) open(row);")
# the row's ⋯ menu only held "Open client" (= the click) and "Quick view" (= the panel): it goes; the desktop cell stays empty so the columns don't move
menu_d = "      <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}><button data-testid={`customer-row-menu-${c.id}`} onClick={() => setMenu(true)} style={{ border: 0, background: 'transparent', cursor: 'pointer', color: C.textMuted, padding: 6 }}><I n=\"ellipsis\" /></button>{menu ? <Menu testID=\"row-menu\" onClose={() => setMenu(false)} items={[{ label: 'Open client', onClick: onOpen }, { label: 'Quick view', onClick: onClick }]} /> : null}</div>\n"
menu_p = "      <div style={{ position: 'relative', flex: 'none' }} onClick={(e) => e.stopPropagation()}><button data-testid={`customer-row-menu-${c.id}`} aria-label=\"More\" onClick={() => setMenu(true)} style={PH.more}><I n=\"ellipsis\" /></button>{menu ? <Menu testID=\"row-menu\" onClose={() => setMenu(false)} items={[{ label: 'Open client', onClick: onOpen }, { label: 'Quick view', onClick: onClick }]} /> : null}</div>\n"
a = once(a, menu_d, "      <div />\n")
a = once(a, menu_p, "")
write('components/crm/v2/ClientsView.new.tsx', a)
row = a[a.index("        <TabRow>\n"):a.index("        </TabRow>\n") + len("        </TabRow>\n")]
assert row.count('<Tab ') == 2, row
drop = """        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Tab testID="tab-attention" attention label="Needs attention" n={count('attention')} active={tab === 'attention'} onClick={() => setTab('attention')} />
          <Select testID="clients-status-select" value={TABS.some(([k]) => k === tab) ? tab : ''} onChange={(k) => { if (k) { setTab(k); setShown(15); } }} style={{ flex: 1, minWidth: 0, height: 40 }} opts={[...(TABS.some(([k]) => k === tab) ? [] : [{ k: '', l: 'All statuses' }]), ...TABS.map(([k, l]) => ({ k, l: `${l} · ${count(k)}` }))]} />
        </div>
"""
write('components/crm/v2/ClientsView.newdrop.tsx', a.replace(row, drop))
h = read('components/crm/v2/CrmHome.tsx')
imp = "import { ClientsView } from './ClientsView';\n"
write('components/crm/v2/CrmHome.new.tsx', once(h, imp, "import { ClientsView } from './ClientsView.new';\n"))
write('components/crm/v2/CrmHome.newdrop.tsx', once(h, imp, "import { ClientsView } from './ClientsView.newdrop';\n"))
print('crm variants written')

# ---------- more room top to bottom (Josh, 29 Dec: "give more gap in length, the elements are too close to one another" — Invoices;
#            "do the same in crm and the mobile version of estimate and crm")
# ListKit's Row takes an optional style (additive; every other page unchanged)
lk = read('components/lists/ListKit.tsx')
if "testID: string; last?: boolean; style?: any }) {" not in lk:
    lk = once(lk, "export function Row({ children, onPress, testID, last }: { children: React.ReactNode; onPress: () => void; testID: string; last?: boolean }) {", "export function Row({ children, onPress, testID, last, style }: { children: React.ReactNode; onPress: () => void; testID: string; last?: boolean; style?: any }) {")
    lk = once(lk, "style={[k.trow, h && { backgroundColor: t.colors.accentBg }, last && { borderBottomWidth: 0 }]} testID={testID}>", "style={[k.trow, style, h && { backgroundColor: t.colors.accentBg }, last && { borderBottomWidth: 0 }]} testID={testID}>")
    write('components/lists/ListKit.tsx', lk)

def roomy_phone(x, rowvar):
    x = x.replace("style={ph.search} />", "style={[ph.search, { marginTop: 18 }]} />")
    x = x.replace("<View style={[k.tableCard, { marginTop: 12 }]}", "<View style={[k.tableCard, { marginTop: 18 }]}")
    x = x.replace(f"style={{[ph.row, {rowvar} === 0 && {{ borderTopWidth: 0 }}]}}>", f"style={{[ph.row, {{ paddingVertical: 16 }}, {rowvar} === 0 && {{ borderTopWidth: 0 }}]}}>")
    x = x.replace("<ScrollView horizontal showsHorizontalScrollIndicator={false} style={ph.trow}", "<ScrollView horizontal showsHorizontalScrollIndicator={false} style={[ph.trow, { marginTop: 20 }]}")
    x = x.replace("<View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, zIndex: 20 }}", "<View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 20, zIndex: 20 }}")
    return x

for f in ('app/admin/estimates.notiles.tsx', 'app/admin/estimates.phonedrop.tsx'):     # estimates: the phone layout only
    x = read(f); y = roomy_phone(x, 'i'); assert y != x; write(f, y)

for f in ('app/admin/invoices.notiles.tsx', 'app/admin/invoices.notilesdrop.tsx'):          # invoices: desktop and phone
    x = roomy_phone(read(f), 'idx')
    x = once(x, '<View style={k.pageTop} testID="invoices-page-top">', '<View style={[k.pageTop, { marginBottom: 22 }]} testID="invoices-page-top">')
    x = once(x, "        <View style={k.toolbar}>", "        <View style={[k.toolbar, { marginBottom: 22, rowGap: 18 }]}>")
    x = once(x, "          <View style={k.thead}>", "          <View style={[k.thead, { paddingVertical: 12 }]}>")
    x = once(x, "testID={`invoice-row-${num}`} last={idx === Math.min(shown, list.length) - 1}>", "testID={`invoice-row-${num}`} last={idx === Math.min(shown, list.length) - 1} style={{ paddingVertical: 15 }}>")
    write(f, x)

for f in ('components/crm/v2/CrmHome.new.tsx', 'components/crm/v2/CrmHome.newdrop.tsx'):  # CRM: desktop and phone
    x = once(read(f), "gap: 18, flex: 1, minHeight: 0, overflowY: 'auto', ...(phone ? { padding: PH.page.padding, gap: 16 } : {})", "gap: 24, flex: 1, minHeight: 0, overflowY: 'auto', ...(phone ? { padding: PH.page.padding, gap: 20 } : {})")
    write(f, x)
for f in ('components/crm/v2/ClientsView.new.tsx', 'components/crm/v2/ClientsView.newdrop.tsx'):
    x = read(f)
    x = once(x, "style={{ display: 'flex', flexDirection: 'column', gap: phone ? 0 : 16 }}", "style={{ display: 'flex', flexDirection: 'column', gap: phone ? 0 : 22 }}")
    x = once(x, "gap: 10, padding: '9px 14px', borderBottom: `1px solid ${C.border}`, background: C.sunken,", "gap: 10, padding: '12px 14px', borderBottom: `1px solid ${C.border}`, background: C.sunken,")
    x = once(x, "gap: 10, padding: '11px 14px', borderBottom: `1px solid ${C.border}`, cursor: 'pointer',", "gap: 10, padding: '15px 14px', borderBottom: `1px solid ${C.border}`, cursor: 'pointer',")
    x = once(x, "style={{ ...PH.row, borderTop: 0, borderBottom: `1px solid ${C.border}`,", "style={{ ...PH.row, padding: '16px 6px 16px 14px', borderTop: 0, borderBottom: `1px solid ${C.border}`,")
    x = once(x, "<div style={{ marginTop: 14 }}><Search testID=\"customers-search-input\"", "<div style={{ marginTop: 18 }}><Search testID=\"customers-search-input\"")
    x = once(x, "<div style={PH.fgrid}><Select testID=\"customers-sort\"", "<div style={{ ...PH.fgrid, marginTop: 12 }}><Select testID=\"customers-sort\"")
    write(f, x)
print('spacing written')

# ---------- tidy: what the changes left unused (imports, invoices' own PhoneStat, projects' mgBg) — nothing else
for f in ('app/admin/invoices.notiles.tsx', 'app/admin/invoices.notilesdrop.tsx'):
    x = read(f)
    x = once(x, "PAGE, Tone, StatTile, AttentionTab,", "PAGE, Tone, AttentionTab,")
    i = x.index("\nfunction PhoneStat("); j = x.index("\n}\n", i) + 2
    assert 'PhoneStat' not in x[:i] + x[j:], 'PhoneStat still used'
    x = x[:i] + x[j:]
    write(f, x)
for f in ('app/admin/projects.new.tsx', 'app/admin/projects.newdrop.tsx'):
    x = read(f)
    x = once(x, "daysAgo, web, StatTile, AttentionTab,", "daysAgo, web, AttentionTab,")
    x = once(x, "import { PhoneStat, ph } from '../../components/phone/phoneRN';", "import { ph } from '../../components/phone/phoneRN';")
    x = once(x, "const mgBg = (tn: Tone) => ({ backgroundColor: tn === 'success' ? t.colors.successBg : tn === 'warning' ? t.colors.warningBg : t.colors.dangerBg });\n", "")
    assert 'mgBg' not in x
    write(f, x)
for f in ('components/crm/v2/ClientsView.new.tsx', 'components/crm/v2/ClientsView.newdrop.tsx'):
    x = read(f)
    x = once(x, "Search, Select, Tab, Tile, ago,", "Search, Select, Tab, ago,")
    if 'TabRow>' not in x:
        x = once(x, "import { PH, TabRow, usePhone } from '../../phone/phoneKit';", "import { PH, usePhone } from '../../phone/phoneKit';")
    write(f, x)
print('tidy written')
