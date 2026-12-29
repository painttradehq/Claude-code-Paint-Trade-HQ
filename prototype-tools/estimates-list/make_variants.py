"""From today's app/admin/estimates.tsx, write two copies beside it:
  estimates.notiles.tsx   — the three tiles (Open pipeline · Awaiting reply · Accepted in …) taken out, desktop and phone; nothing else changed
  estimates.countonly.tsx — the same, and the line under the title shows the count only (no "$… open pipeline across N")
Exact edits; stops if today's file doesn't match."""
import sys
src = sys.argv[1]
s = open(src).read()

def cut(text, start, end_marker):
    i = text.index(start); j = text.index(end_marker, i)
    assert text.count(start) == 1, start[:60]
    return text[:i] + text[j:]

desk = "        <View style={[k.stats, width < 760 && { flexDirection: 'column' }]} testID=\"estimates-stats\">"
phone = "          <View style={ph.tiles} testID=\"estimates-stats\">"
a = cut(s, desk, "        <View style={k.toolbar}>")
a = cut(a, phone, "          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={ph.trow}")
assert 'estimates-stats' not in a and a.count('StatTile view=') == 0 and a.count('PhoneStat view=') == 0
open(src.replace('.tsx', '.notiles.tsx'), 'w').write(a)

sub = "{live.length} estimate{live.length === 1 ? '' : 's'} · {money(sum(open))} open pipeline across {open.length}</Text>"
assert a.count(sub) == 2, a.count(sub)
b = a.replace(sub, "{live.length} estimate{live.length === 1 ? '' : 's'}</Text>")
open(src.replace('.tsx', '.countonly.tsx'), 'w').write(b)
print('variants written')
