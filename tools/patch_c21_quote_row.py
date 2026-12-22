#!/usr/bin/env python3
"""Round C21 (prototype + suite) — "Open the quote" sits above Added work, so "The work" always has something under it. Run once."""
import io
R = '/home/user/Claude-code-Paint-Trade-HQ/'
def ed(P, prs):
    s = io.open(R + P, encoding='utf-8').read()
    for a, b in prs:
        assert s.count(a) == 1, (P, s.count(a), a[:100]); s = s.replace(a, b)
    io.open(R + P, 'w', encoding='utf-8').write(s)
s = io.open(R + 'c1-crew-shell.html', encoding='utf-8').read()
L = s.split('\n')
i = next(k for k, l in enumerate(L) if l.strip() == '${scopeHtml(j)}'); row = L[i + 1]
assert 'data-testid="crew-job-quote"' in row
L[i + 1] = row.replace('${workBare(j) ? 0 : 20}', '${workBare(j) ? 0 : 20}') + '\n      ${addedHtml(j)}'
s = '\n'.join(L)
a = "return !(sc.summary && S.summary) && !(S.added && S.added.length); };"; assert s.count(a) == 1
s = s.replace(a, "return !(sc.summary && S.summary); };")
s = s.replace("  // true when nothing is drawn between the label and the quote row (no summary card, no added work)", "  // true when nothing is drawn between the label and the quote row (no summary card) · C21 — Added work comes after the quote row")
j = s.index('  function scopeHtml(j){'); k = s.index("\n  }\n", j) + 5; fn = s[j:k]
al = next(l for l in fn.split('\n') if l.strip().startswith('const added = '))
fn2 = fn.replace(al + '\n', '').replace("${added}`;", "`;"); assert '${added}' not in fn2 and fn2 != fn
s = s[:j] + fn2 + "  function addedHtml(j){\n    const S = scopeOf(j);\n" + al.replace('const added = ', 'return ') + "\n  }\n" + s[k:]
io.open(R + 'c1-crew-shell.html', 'w', encoding='utf-8').write(s)
t = io.open(R + 'tools/test_c1.js', encoding='utf-8').read()
def sw(a, b, c=1):
    global t
    assert t.count(a) == c, (t.count(a), a[:100]); t = t.replace(a, b)
m = next(l for l in t.split('\n') if 'const workSeq = ' in l)
sw(m, r"""  const workSeq = () => p.evaluate(() => { const k = [...document.querySelectorAll('#jobBody > *')]; const i = k.findIndex(e => e.dataset.testid === 'crew-job-work'); const out = []; for (const e of k.slice(i)) { if (/^Paints/.test(e.textContent.trim())) break; const q = !!e.querySelector('[data-testid="crew-job-quote"]'); out.push(e.dataset.testid || (q ? 'quote' : e.textContent.trim())); } return out.join(' > '); });""")
sw("after the label come the summary card, Added work and the quote row, in that order; the quote row sits 20 px under the added work", "after the label come the summary card, the quote row and Added work, in that order (C21); the quote row sits 20 px under the summary")
sw("'crew-job-work > crew-scope-summary > Added work > crew-scope-added > quote'", "'crew-job-work > crew-scope-summary > quote > Added work > crew-scope-added'", 2)
sw("no summary on the quote: label, Added work, quote row", "no summary on the quote: label, quote row, Added work: never two headings in a row (C21)")
sw("(await workSeq()) === 'crew-job-work > Added work > crew-scope-added > quote'", "(await workSeq()) === 'crew-job-work > quote > Added work > crew-scope-added' && Math.abs((await gapAbove(T('crew-job-quote'))) - 10) <= 1")
io.open(R + 'tools/test_c1.js', 'w', encoding='utf-8').write(t); print('ok')
