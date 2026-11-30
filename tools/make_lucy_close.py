"""Lucy's window: a click outside closes it (the chat stays), New chat (+) comes out of the ⋯ menu onto the header where
the ✕ was, and Close takes New chat's place in the menu. Patches lucy-operator.html → lucy-window-close.html."""
import pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
s = (ROOT / 'lucy-operator.html').read_text()


def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a))
    s = s.replace(a, b)


X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>'

# title
i, j = s.index('<title>'), s.index('</title>')
s = s[:i] + '<title>Lucy’s window — click outside to close, New chat on the header — Paint Trade HQ' + s[j:]

# 1 · the header: ✕ leaves; New chat (+) shows, last in the row — where the ✕ was
rep('.tc-head .tools #tcHist, .tc-head .tools #tcNew, .tc-head .tools #tcGear{ display:none !important; }',
    '.tc-head .tools #tcHist, .tc-head .tools #tcGear{ display:none !important; }')
rep('<button id="tcNew" hidden data-testid="ai-new-chat-btn"', '<button id="tcNew" data-testid="ai-new-chat-btn"')
i = s.index('<button id="tcMin" data-testid="tc-close"'); j = s.index('</button>', i) + len('</button>')
s = s[:i].rstrip(' ') + s[j:]
rep("$('#tcGear').hidden = tab !== 'assistant'; $('#tcNew').hidden = tab !== 'assistant';", "$('#tcGear').hidden = tab !== 'assistant';")
rep("  if (t.closest('#tcMin')) { closeBox(); return; }\n", '')
rep("if (t.closest('#tcNew')) { AI.msgs = []; AI.list = false; AI.attach = false; render(); $('#tcInput').focus(); return; }",
    "if (t.closest('#tcNew')) { tab = 'assistant'; AI.msgs = []; AI.list = false; AI.attach = false; render(); tcHelpMode(); $('#tcInput').focus(); return; }")

# 2 · the ⋯ menu: Close sits where New chat was
i = s.index('<button data-menu="new" data-testid="tc-menu-new">'); j = s.index('</button>', i) + len('</button>')
s = s[:i] + f'<button data-menu="close" data-testid="tc-close">{X}Close</button>' + s[j:]
rep("const k = mi.dataset.menu || mi.dataset.tab; if (k === 'new') {", "const k = mi.dataset.menu || mi.dataset.tab; if (k === 'close') { closeBox(); } else if (k === 'new') {")

# 3 · a press that starts outside Lucy's window closes it; nothing inside is touched
rep("function closeBox(){ $('#tc').hidden = true; $('#tcBubble').classList.remove('open'); }",
    "function closeBox(){ $('#tc').hidden = true; $('#tcBubble').classList.remove('open'); if (typeof tcMenuClose === 'function') tcMenuClose(); }\n"
    "/* a press that starts outside Lucy's window closes it — the chat, a half-typed message and a running reply stay as they are */\n"
    "document.addEventListener('pointerdown', e => {\n"
    "  if ($('#tc').hidden || !$('#pop').hidden) return;   // closed already, or Lucy's setup is open over it\n"
    "  if (e.target.closest('#tc, #pop, #tcBubble')) return;\n"
    "  closeBox();\n"
    "}, true);")
(ROOT / 'lucy-window-close.html').write_text(s)
print('written', len(s))
