"""From today's list pages (GitHub main), write the variants beside them, by exact edits that stop if a page doesn't match.
Usage: python3 make_variants.py <frontend root>

  app/admin/estimates.notiles.tsx    the three tiles out (desktop and phone); nothing else
  app/admin/estimates.phonedrop.tsx  the same + on a phone the status tabs become one dropdown beside Needs attention
  app/admin/invoices.mini.tsx        the three numbers kept, smaller and without frames (MiniStat)
  app/admin/invoices.minidrop.tsx    the same + the phone dropdown
  app/admin/projects.new.tsx         the three tiles out, the new Business performance section, the job cards trimmed
  app/admin/projects.newdrop.tsx     the same + the phone dropdown
and copies components/lists/StatusSelect.tsx, components/lists/MiniStats.tsx, components/project/BusinessPerformance.tsx (from ./components)."""
import os, shutil, sys

root = sys.argv[1].rstrip('/')
here = os.path.dirname(os.path.abspath(__file__))
for f, d in [('StatusSelect.tsx', 'components/lists'), ('MiniStats.tsx', 'components/lists'), ('BusinessPerformance.tsx', 'components/project')]:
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
a = cut(s, "        <View style={[k.stats, width < 760 && { flexDirection: 'column' }]} testID=\"estimates-stats\">", "        <View style={k.toolbar}>")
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
imp = "import { PhoneStat, ph } from '../../components/phone/phoneRN';\n"
b = once(once(a, row, drop), imp, imp + "import { StatusSelect } from '../../components/lists/StatusSelect';\n")
write('app/admin/estimates.phonedrop.tsx', b)

# ---------- invoices
s = read('app/admin/invoices.tsx')
i, j = block(s, "        <View style={[k.stats, width < 760 && { flexDirection: 'column' }]} testID=\"invoices-stats\">")
blk = s[i:j]
blk = blk.replace("<View style={[k.stats, width < 760 && { flexDirection: 'column' }]} testID=\"invoices-stats\">", "<MiniStatRow testID=\"invoices-stats\">").replace("<StatTile ", "<MiniStat ")
blk = blk[:blk.rindex('</View>')] + '</MiniStatRow>'
a = s[:i] + blk + s[j:]
i, j = block(a, "          <View style={ph.tiles} testID=\"invoices-stats\">")
blk = a[i:j]
blk = blk.replace("<View style={ph.tiles} testID=\"invoices-stats\">", "<MiniStatRow phone testID=\"invoices-stats\">").replace("<PhoneStat wide ", "<MiniStat phone ").replace("<PhoneStat ", "<MiniStat phone ")
blk = blk[:blk.rindex('</View>')] + '</MiniStatRow>'
a = a[:i] + blk + a[j:]
assert 'StatTile view=' not in a and 'PhoneStat view=' not in a and 'PhoneStat wide' not in a
imp = "import { ConfirmModal } from '../../components/ConfirmModal';\n"  # invoices.tsx keeps its own PhoneStat (line 325), so the new import goes after this one
a = once(a, imp, imp + "import { MiniStat, MiniStatRow } from '../../components/lists/MiniStats';\n")
write('app/admin/invoices.mini.tsx', a)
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
b = once(once(a, row, drop), "import { MiniStat, MiniStatRow } from '../../components/lists/MiniStats';\n", "import { MiniStat, MiniStatRow } from '../../components/lists/MiniStats';\nimport { StatusSelect } from '../../components/lists/StatusSelect';\n")
write('app/admin/invoices.minidrop.tsx', b)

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
