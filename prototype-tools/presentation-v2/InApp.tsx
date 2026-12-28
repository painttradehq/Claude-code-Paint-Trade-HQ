// The presentation editor inside the app — mock-up (Josh, 28 Dec: "we also need a prototype that is in the app to create and edit this presentation").
// Two places, both panels on the right, as the app has them today:
//   1. Estimates › ⚙ Quote setup › Presentation — the business's templates (made once, used on every quote).
//   2. The quote builder › Quote details › Presentation pages — this quote's copy: edit it or tailor it with Claude; the template stays as it is.
// The preview sits to the left of the panel (the app's previewPane), now open while editing and as wide as the screen allows.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { FONT } from '../client-view/src/components/calendar/categories';
import { ADDABLE, BLOCK_INFO, Block, BlockType, BUSINESS, CLAUDE, CLIENT, JOB_COLOURS, LIBRARY, TEMPLATES, Theme, fill, makeBlock, uid } from './data';
import { PresentationView } from './View';
import { BlockPanel, ClaudeHelp, LookPanel, Seg, btn as ebtn } from './Editor';

// The app's tokens (frontend/theme/tokens.ts) and button styles (timesheets/tsUtils.tsx)
const T = { accent: '#4B3E86', accentBg: '#F1EEFA', accentInk: '#34295E', bg: '#FAF9F6', surface: '#FFFFFF', sunken: '#F4F2EE', border: '#E7E3DA', borderStrong: '#D8D3C7', text: '#1E1C1A', text2: '#6B675F', muted: '#9B968A', danger: '#C6382E' };
const F = { display: FONT.display, body: FONT.body, semi: FONT.bodySemi, mono: FONT.mono };
const abtn = (x: React.CSSProperties = {}): React.CSSProperties => ({ display: 'inline-flex', alignItems: 'center', gap: 6, height: 36, padding: '0 13px', borderRadius: 8, border: `1px solid ${T.borderStrong}`, background: T.surface, fontFamily: F.semi, fontSize: 13, color: T.text, cursor: 'pointer', whiteSpace: 'nowrap', boxSizing: 'border-box', ...x });
const aprimary = (x: React.CSSProperties = {}) => abtn({ background: T.accent, border: `1px solid ${T.accent}`, color: '#fff', ...x });
const kicker: React.CSSProperties = { fontSize: 11, fontFamily: F.semi, letterSpacing: '.06em', textTransform: 'uppercase', color: T.muted, margin: '18px 0 8px' };
const card: React.CSSProperties = { background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: 14 };
const ainput: React.CSSProperties = { width: '100%', boxSizing: 'border-box', height: 38, padding: '0 10px', borderRadius: 8, border: `1px solid ${T.borderStrong}`, fontFamily: F.body, fontSize: 13.5, background: T.sunken, color: T.text, outline: 'none' };
const link: React.CSSProperties = { color: T.accent, fontSize: 13, fontFamily: F.semi, cursor: 'pointer', whiteSpace: 'nowrap', border: 0, background: 'none', padding: 0 };

type Tpl = { id: string; name: string; type: 'Residential' | 'Commercial'; blocks: Block[]; theme: Theme };
const theme0: Theme = { accent: BUSINESS.accent, font: 'classic' };
const nBlocks = (b: Block[]) => b.filter((x) => x.type !== 'break').length;
const nPages = (b: Block[]) => 1 + (b.some((x) => x.type !== 'cover' && x.type !== 'break') ? b.filter((x) => x.type === 'break').length + 1 : 0);
const describe = (b: Block[]) => `${nBlocks(b)} blocks · ${nPages(b)} PDF pages`;
const clone = (b: Block[]) => b.map((x) => ({ ...x, id: uid(), photos: x.photos && [...x.photos], captions: x.captions && [...x.captions], items: x.items && x.items.map((i) => ({ ...i })) }));
const coverOf = (b: Block[]) => b.find((x) => x.type === 'cover')?.photos?.[0];

function useWidth() { const [w, setW] = React.useState(window.innerWidth); React.useEffect(() => { const f = () => setW(window.innerWidth); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []); return w; }

/** Draws a page at its real width and shrinks it to fit the pane (clicks still land on the right block). */
function Scaled({ width, base, children }: { width: number; base: number; children: React.ReactNode }) {
  const s = Math.min(1, width / base); const ref = React.useRef<HTMLDivElement>(null); const [h, setH] = React.useState(0);
  React.useLayoutEffect(() => { const el = ref.current; if (!el) return; const ro = new ResizeObserver(() => setH(el.offsetHeight)); ro.observe(el); setH(el.offsetHeight); return () => ro.disconnect(); }, []);
  return <div style={{ width: base * s, height: h * s, overflow: 'hidden', margin: '0 auto' }}><div ref={ref} style={{ width: base, transform: `scale(${s})`, transformOrigin: '0 0' }}>{children}</div></div>;
}

type Device = 'desktop' | 'phone' | 'pdf';
function PreviewPane({ blocks, theme, sel, onSelect, width, device, setDevice, onClose, overlay }: { blocks: Block[]; theme: Theme; sel: string | null; onSelect: (id: string) => void; width: number; device: Device; setDevice: (d: Device) => void; onClose: () => void; overlay?: boolean }) {
  const inner = Math.max(200, width - 32);
  return <aside data-testid="preview-pane" onClick={(e) => e.stopPropagation()} style={{ width, flexShrink: 0, height: '100%', background: T.bg, borderRight: `1px solid ${T.border}`, display: 'flex', flexDirection: 'column', fontFamily: F.body, boxShadow: '-12px 0 40px rgba(20,16,10,.12)', ...(overlay ? { position: 'absolute', inset: 0, zIndex: 3, width: '100%' } : null) }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px 10px 16px', borderBottom: `1px solid ${T.border}`, background: T.surface, flexWrap: 'wrap' }}>
      <div style={{ flex: '1 1 120px', minWidth: 0, fontSize: 13.5, fontFamily: F.semi, color: T.text }}>Live preview{width > 560 && <span style={{ color: T.muted, fontFamily: F.body }}> · as the client sees it · click a block to change it</span>}</div>
      <div style={{ width: 232 }}><Seg value={device} options={[['desktop', 'Desktop'], ['phone', 'Phone'], ['pdf', 'PDF']]} onChange={setDevice} /></div>
      <button data-testid="preview-close" onClick={onClose} aria-label="Close preview" style={{ border: 'none', background: 'none', color: T.muted, cursor: 'pointer', fontSize: 22, lineHeight: 1, width: 32, height: 32 }}>×</button>
    </div>
    <div data-testid="preview-scroll" style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 16, background: '#EDEAF3' }}>
      {device === 'desktop' && <Scaled key="d" width={inner} base={1000}><PresentationView blocks={blocks} theme={theme} mode="web" selected={sel} onSelect={onSelect} /></Scaled>}
      {device === 'phone' && <Scaled key="p" width={inner} base={390}><div style={{ width: 390, border: '8px solid #1E1C1A', borderRadius: 28, overflow: 'hidden', background: '#fff' }}><PresentationView blocks={blocks} theme={theme} mode="web" narrow selected={sel} onSelect={onSelect} /></div></Scaled>}
      {device === 'pdf' && <PresentationView blocks={blocks} theme={theme} mode="pdf" selected={sel} onSelect={onSelect} />}
    </div>
  </aside>;
}

/** The editor's state, kept by whichever screen opens it. */
type Ed = { sel: string | null; sub: 'blocks' | 'look' | 'more'; adding: boolean; phoneSettings: boolean; device: Device; preview: boolean };
const ed0 = (blocks: Block[], phone: boolean, sub: Ed['sub'] = 'blocks'): Ed => ({ sel: blocks[1]?.id || null, sub, adding: false, phoneSettings: false, device: phone ? 'phone' : 'desktop', preview: !phone });

function BlockList({ blocks, setBlocks, ed, setEd, phone }: { blocks: Block[]; setBlocks: (b: Block[]) => void; ed: Ed; setEd: (e: Ed) => void; phone: boolean }) {
  const [hover, setHover] = React.useState<string | null>(null); // desktop: the move / copy / remove buttons show on the picked row and under the mouse, so the names have room
  const move = (i: number, d: number) => { const j = i + d; if (j < 1 || j >= blocks.length) return; const a = blocks.slice(); [a[i], a[j]] = [a[j], a[i]]; setBlocks(a); };
  return <div data-testid="block-list" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    {blocks.map((x, i) => { const info = BLOCK_INFO[x.type]; const on = x.id === ed.sel && !ed.adding; const fixed = x.type === 'cover';
      return <div key={x.id} data-testid={`row-${x.type}`} onMouseEnter={() => setHover(x.id)} onMouseLeave={() => setHover(null)} onClick={() => setEd({ ...ed, sel: x.id, adding: false, phoneSettings: true })} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 6px 7px 8px', minHeight: 44, boxSizing: 'border-box', borderRadius: 9, cursor: 'pointer', background: on ? T.accentBg : x.type === 'break' ? 'transparent' : '#fff', border: `1px ${x.type === 'break' ? 'dashed' : 'solid'} ${on ? T.accent : T.border}` }}>
        <span style={{ width: 22, textAlign: 'center', color: on ? T.accent : T.text2, flexShrink: 0 }}>{info.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 12.5, fontFamily: F.semi, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: T.text }}>{info.label}</div>{x.heading && x.type !== 'break' ? <div style={{ fontSize: 11.5, color: T.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{fill(x.heading)}</div> : null}</div>
        {!fixed && (phone || on || hover === x.id) && <span data-testid="row-actions" style={{ display: 'flex', flexShrink: 0 }} onClick={(e) => e.stopPropagation()}>
          {[['↑', () => move(i, -1), 'Move up'], ['↓', () => move(i, 1), 'Move down'], ['⧉', () => { const c = { ...x, id: uid() }; const a = blocks.slice(); a.splice(i + 1, 0, c); setBlocks(a); }, 'Duplicate'], ['×', () => { setBlocks(blocks.filter((y) => y.id !== x.id)); if (on) setEd({ ...ed, sel: null }); }, 'Remove']].map(([t, f, l]: any) => <button key={l} type="button" aria-label={l} title={l} onClick={f} style={{ width: 22, height: 28, border: 0, background: 'transparent', cursor: 'pointer', color: T.text2, fontSize: 13, padding: 0 }}>{t}</button>)}
        </span>}
      </div>; })}
    <button type="button" data-testid="add-block" style={{ ...abtn({ justifyContent: 'center', borderStyle: 'dashed', marginTop: 4, height: 40 }) }} onClick={() => setEd({ ...ed, adding: true, phoneSettings: true })}>+ Add a block</button>
  </div>;
}

function AddList({ onAdd }: { onAdd: (t: BlockType) => void }) {
  return <div data-testid="add-list"><div style={{ fontFamily: F.semi, fontSize: 15, marginBottom: 10, color: T.text }}>Add a block</div>
    {ADDABLE.map((t) => <button key={t} type="button" data-testid={`add-${t}`} onClick={() => onAdd(t)} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', width: '100%', textAlign: 'left', border: `1px solid ${T.border}`, borderRadius: 9, background: '#fff', padding: '9px 10px', marginBottom: 6, cursor: 'pointer' }}><span style={{ width: 24, color: T.accent, textAlign: 'center' }}>{BLOCK_INFO[t].icon}</span><span><span style={{ display: 'block', fontSize: 13, fontFamily: F.semi, color: T.text }}>{BLOCK_INFO[t].label}</span><span style={{ fontSize: 12, color: T.muted }}>{BLOCK_INFO[t].desc}</span></span></button>)}
    <div style={{ fontSize: 12, color: T.muted }}>Up to 30 blocks. The new block goes under the one you picked.</div></div>;
}

/** The editor inside the panel: Blocks · Look · (Details | Tailor with Claude). */
function EditorBody({ blocks, setBlocks, theme, setTheme, ed, setEd, phone, moreLabel, more }: { blocks: Block[]; setBlocks: (b: Block[]) => void; theme: Theme; setTheme: (t: Theme) => void; ed: Ed; setEd: (e: Ed) => void; phone: boolean; moreLabel: string; more: React.ReactNode }) {
  const b = blocks.find((x) => x.id === ed.sel) || null;
  const set = (p: Partial<Block>) => b && setBlocks(blocks.map((x) => (x.id === b.id ? { ...x, ...p } : x)));
  const add = (t: BlockType) => { const nb = makeBlock(t); const i = Math.max(1, blocks.findIndex((x) => x.id === ed.sel) + 1); const a = blocks.slice(); a.splice(i, 0, nb); setBlocks(a); setEd({ ...ed, sel: nb.id, adding: false, phoneSettings: true }); };
  const settings = ed.adding ? <AddList onAdd={add} /> : b ? <BlockPanel key={b.id} b={b} set={set} /> : <div style={{ fontSize: 13, color: T.text2 }}>Pick a block in the list or in the preview to change it.</div>;
  const subTab = (k: Ed['sub'], l: string) => <button key={k} type="button" data-testid={`sub-${k}`} onClick={() => setEd({ ...ed, sub: k })} style={{ height: 34, padding: '0 12px', border: 'none', borderBottom: `2px solid ${ed.sub === k ? T.accent : 'transparent'}`, background: 'none', color: ed.sub === k ? T.text : T.text2, fontFamily: F.semi, fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' }}>{l}</button>;
  return <div data-testid="editor-body">
    <div style={{ display: 'flex', gap: 2, borderBottom: `1px solid ${T.border}`, marginBottom: 14, overflowX: 'auto' }}>{subTab('blocks', `Blocks · ${nBlocks(blocks)}`)}{subTab('look', 'Look')}{subTab('more', moreLabel)}</div>
    {ed.sub === 'blocks' && (phone
      ? (ed.phoneSettings && (ed.adding || b) ? <div><button type="button" data-testid="back-to-list" style={{ ...link, marginBottom: 12, minHeight: 32 }} onClick={() => setEd({ ...ed, phoneSettings: false, adding: false })}>← All blocks</button>{settings}</div> : <BlockList blocks={blocks} setBlocks={setBlocks} ed={ed} setEd={setEd} phone />)
      : <div style={{ display: 'grid', gridTemplateColumns: '208px minmax(0, 1fr)', gap: 16, alignItems: 'start' }}><BlockList blocks={blocks} setBlocks={setBlocks} ed={ed} setEd={setEd} phone={false} /><div data-testid="block-settings" style={{ borderLeft: `1px solid ${T.border}`, paddingLeft: 16, minWidth: 0 }}>{settings}</div></div>)}
    {ed.sub === 'look' && <div style={{ maxWidth: 420 }}><LookPanel theme={theme} setTheme={setTheme} /></div>}
    {ed.sub === 'more' && more}
  </div>;
}

/** The right-hand panel with the preview to its left — the app's SetupPanel shell (680 px, 600 under 1100, full width on a phone). */
function Panel({ w, testId, header, body, footer, preview, onScrim }: { w: number; testId: string; header: React.ReactNode; body: React.ReactNode; footer: React.ReactNode; preview?: (width: number, overlay: boolean) => React.ReactNode; onScrim: () => void }) {
  const phone = w < 768; const pw = phone ? w : w < 1100 ? 600 : 680; const room = w - pw; const beside = !phone && room >= 380;
  return <div onClick={onScrim} style={{ position: 'absolute', inset: 0, background: 'rgba(30,26,20,.28)', zIndex: 20, display: 'flex', justifyContent: 'flex-end', alignItems: 'stretch' }}>
    {preview && beside && preview(room, false)}
    <aside data-testid={testId} role="dialog" onClick={(e) => e.stopPropagation()} style={{ position: 'relative', width: pw, maxWidth: '100%', height: '100%', background: T.bg, display: 'flex', flexDirection: 'column', boxShadow: '-12px 0 40px rgba(20,16,10,.18)', fontFamily: F.body, color: T.text }}>
      <div style={{ padding: phone ? '12px 8px 0 16px' : '18px 22px 0', background: T.surface, borderBottom: `1px solid ${T.border}` }}>{header}</div>
      <div data-testid="panel-scroll" style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: phone ? '4px 14px 18px' : '4px 22px 18px', minHeight: 0 }}>{body}</div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: phone ? '10px 14px' : '12px 22px', borderTop: `1px solid ${T.border}`, background: T.surface }}>{footer}</div>
      {preview && !beside && preview(pw, true)}
    </aside>
  </div>;
}
const PanelTitle = ({ title, sub, onClose, phone }: { title: string; sub: string; onClose: () => void; phone: boolean }) => <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}><div style={{ flex: 1, minWidth: 0 }}><h2 style={{ margin: 0, fontFamily: F.display, fontSize: phone ? 20 : 22, fontWeight: 400 }}>{title}</h2><div style={{ fontSize: 12.5, color: T.muted, marginTop: 3 }}>{sub}</div></div>
  <button data-testid="panel-close" onClick={onClose} aria-label="Close" style={{ border: 'none', background: 'none', color: T.muted, cursor: 'pointer', fontSize: 22, lineHeight: 1, width: 40, height: 36, flexShrink: 0 }}>×</button></div>;

// ---------------------------------------------------------------- the app around it (side menu and pages, dimmed behind the panel)
const NAV: [string | null, string[]][] = [[null, ['Dashboard']], ['Pipeline', ['Estimates', 'Invoices', 'Live Projects', 'CRM']], ['Operations', ['Calendar', 'Daily Reports', 'Timesheets', 'Equipment']], ['HR', ['Employees', 'Performance', 'Contracts', 'Training Videos']], [null, ['Settings', 'Help']]];
function AppFrame({ phone, children, overlay }: { phone: boolean; children: React.ReactNode; overlay?: React.ReactNode }) {
  return <div style={{ position: 'absolute', inset: 0, display: 'flex', background: T.bg, fontFamily: F.body, color: T.text }}>
    {!phone && <nav style={{ width: 260, flexShrink: 0, background: T.surface, borderRight: `1px solid ${T.border}`, padding: '18px 12px', overflow: 'hidden' }}>
      <div style={{ fontFamily: F.semi, fontSize: 15, padding: '0 10px 14px' }}>Paint Trade HQ</div>
      {NAV.map(([g, items], i) => <div key={i} style={{ marginBottom: 10 }}>{g && <div style={{ fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: T.muted, padding: '6px 10px', fontFamily: F.semi }}>{g}</div>}
        {items.map((l) => <div key={l} style={{ padding: '7px 10px', borderRadius: 8, fontSize: 13.5, background: l === 'Estimates' ? T.accentBg : 'transparent', color: l === 'Estimates' ? T.accentInk : T.text2, fontFamily: l === 'Estimates' ? F.semi : F.body }}>{l}</div>)}</div>)}
    </nav>}
    <div style={{ flex: 1, minWidth: 0, overflow: 'hidden', position: 'relative' }}>{children}</div>
    {overlay}{/* over the side menu too, as the app's Portal */}
  </div>;
}

// ---------------------------------------------------------------- 1. Quote setup › Presentation
const TABS: [string, string][] = [['pricing', 'Pricing & payment'], ['terms', 'Terms'], ['pdf', 'Quote PDF'], ['presentation', 'Presentation'], ['rules', 'Quoting rules']];
const STARTS = [...TEMPLATES.map((t) => ({ key: t.key, name: t.name, desc: t.desc, make: t.make })), { key: 'blank', name: 'Blank', desc: 'Just the cover and the accept button. Add your own blocks.', make: () => [makeBlock('cover'), makeBlock('cta')] }];

function SetupScreen({ w, tpls, setTpls }: { w: number; tpls: Tpl[]; setTpls: (t: Tpl[]) => void }) {
  const phone = w < 768;
  const [open, setOpen] = React.useState(true); const [tab, setTab] = React.useState('presentation');
  const [editing, setEditing] = React.useState<null | string>(null); // template id or 'new'
  const [draft, setDraft] = React.useState<Tpl | null>(null); const [dirty, setDirty] = React.useState(false); const [saved, setSaved] = React.useState(false);
  const [ed, setEd] = React.useState<Ed>(ed0([], phone));
  const [start, setStart] = React.useState('interior'); const [newName, setNewName] = React.useState(''); const [newType, setNewType] = React.useState<Tpl['type']>('Residential');
  const [confirm, setConfirm] = React.useState<null | string>(null); const [defaultOn, setDefaultOn] = React.useState(true);
  const strip = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => { const el = strip.current; const on = el?.querySelector('[data-on]') as HTMLElement | null; if (el && on && (on.offsetLeft + on.offsetWidth > el.scrollLeft + el.clientWidth || on.offsetLeft < el.scrollLeft)) el.scrollLeft = on.offsetLeft - 8; }, [tab, open]);
  const startBlocks = React.useMemo(() => STARTS.find((s) => s.key === start)!.make(), [start]);

  const openTpl = (t: Tpl) => { const d = { ...t, blocks: clone(t.blocks), theme: { ...t.theme } }; setDraft(d); setEditing(t.id); setDirty(false); setEd(ed0(d.blocks, phone)); setConfirm(null); };
  const upd = (p: Partial<Tpl>) => { if (!draft) return; setDraft({ ...draft, ...p }); setDirty(true); };
  const leave = () => { setEditing(null); setDraft(null); setDirty(false); setConfirm(null); };
  const save = () => { if (!draft) return; setTpls(tpls.some((t) => t.id === draft.id) ? tpls.map((t) => (t.id === draft.id ? draft : t)) : [...tpls, draft]); setDirty(false); setSaved(true); setTimeout(() => setSaved(false), 1600); };
  const create = () => { const t: Tpl = { id: uid(), name: newName.trim() || STARTS.find((s) => s.key === start)!.name, type: newType, blocks: clone(startBlocks), theme: { ...theme0 } }; setTpls([...tpls, t]); openTpl(t); };

  const header = <><PanelTitle phone={phone} title="⚙ Quote setup" sub="Defaults for every new quote. A single quote is changed in its builder, not here." onClose={() => setOpen(false)} />
    <div ref={strip} style={{ display: 'flex', gap: 2, marginTop: 12, overflowX: 'auto' }}>{TABS.map(([k, l]) => <button key={k} data-testid={`qs-tab-${k}`} data-on={tab === k ? '1' : undefined} onClick={() => { setTab(k); leave(); }} style={{ flexShrink: 0, whiteSpace: 'nowrap', height: 36, padding: '0 12px', border: 'none', borderBottom: `2px solid ${tab === k ? T.accent : 'transparent'}`, background: 'none', color: tab === k ? T.text : T.text2, fontFamily: F.semi, fontSize: 13.5, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>{l}{dirty && tab === k && <span style={{ width: 7, height: 7, borderRadius: 4, background: T.accent }} />}</button>)}</div></>;

  let body: React.ReactNode; let footer: React.ReactNode; let preview: ((pw: number, overlay: boolean) => React.ReactNode) | undefined;
  const previewFor = (blocks: Block[], theme: Theme, sel: string | null, onSelect: (id: string) => void) => (pw: number, overlay: boolean) => (ed.preview ? <PreviewPane blocks={blocks} theme={theme} sel={sel} onSelect={onSelect} width={pw} device={ed.device} setDevice={(d) => setEd({ ...ed, device: d })} onClose={() => setEd({ ...ed, preview: false })} overlay={overlay} /> : null);
  const previewBtn = <button type="button" data-testid="preview-open" aria-pressed={ed.preview} onClick={() => setEd({ ...ed, preview: !ed.preview })} style={abtn({ height: 30, fontSize: 12.5, ...(ed.preview ? { borderColor: T.accent, color: T.accentInk, background: T.accentBg } : {}) })}>👁 {ed.preview ? 'Hide preview' : 'Preview'}</button>;

  if (tab !== 'presentation') {
    body = <div style={{ ...card, marginTop: 16, color: T.muted, fontSize: 13 }}>{TABS.find((t) => t[0] === tab)![1]} stays as it is today — not part of this mock-up.</div>;
    footer = <><span style={{ flex: 1 }} /><button style={abtn()} onClick={() => setOpen(false)}>Close</button></>;
  } else if (editing === 'new') {
    body = <div data-testid="new-template">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '14px 0 12px' }}><button type="button" data-testid="qs-pres-back" style={link} onClick={leave}>← Templates</button><h3 style={{ margin: 0, fontFamily: F.display, fontWeight: 400, fontSize: 19, flex: 1 }}>New template</h3>{previewBtn}</div>
      <label style={{ display: 'block', fontSize: 12, fontFamily: F.semi, color: T.text2, marginBottom: 4 }}>Name</label>
      <input data-testid="new-name" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder={STARTS.find((s) => s.key === start)!.name} style={ainput} />
      <div style={{ ...kicker, marginTop: 14 }}>Used for</div><div style={{ maxWidth: 300 }}><Seg value={newType} options={[['Residential', 'Residential quotes'], ['Commercial', 'Commercial quotes']]} onChange={setNewType} /></div>
      <div style={kicker}>Start from</div>
      <div style={{ display: 'grid', gridTemplateColumns: phone ? '1fr' : '1fr 1fr', gap: 8 }}>{STARTS.map((s) => { const on = start === s.key; const b = s.make(); return <button key={s.key} type="button" data-testid={`start-${s.key}`} onClick={() => setStart(s.key)} style={{ textAlign: 'left', border: `1px solid ${on ? T.accent : T.border}`, background: on ? T.accentBg : '#fff', borderRadius: 10, padding: 10, cursor: 'pointer', display: 'flex', gap: 10 }}>
        <div style={{ width: 54, height: 72, borderRadius: 4, flexShrink: 0, background: coverOf(b) ? `center/cover url("${coverOf(b)}")` : T.sunken, border: `1px solid ${T.border}` }} />
        <div style={{ minWidth: 0 }}><div style={{ fontFamily: F.semi, fontSize: 13.5, color: T.text }}>{s.name}</div><div style={{ fontSize: 12, color: T.text2, marginTop: 2 }}>{s.desc}</div><div style={{ fontSize: 11.5, color: T.muted, marginTop: 4 }}>{describe(b)}</div></div></button>; })}</div>
      <div style={{ fontSize: 12, color: T.muted, marginTop: 10 }}>Your logo, colour, photos and reviews go in by themselves. Change anything after.</div>
    </div>;
    footer = <><span style={{ flex: 1, fontSize: 12, color: T.muted }}>{phone ? '' : 'Opens the template so you can make it yours.'}</span><button style={abtn()} onClick={leave}>Cancel</button><button data-testid="create-template" style={aprimary()} onClick={create}>Create template</button></>;
    preview = previewFor(startBlocks, theme0, null, () => {});
  } else if (editing && draft) {
    const details = <div data-testid="details" style={{ maxWidth: 460 }}>
      <label style={{ display: 'block', fontSize: 12, fontFamily: F.semi, color: T.text2, marginBottom: 4 }}>Name</label><input data-testid="tpl-name" value={draft.name} onChange={(e) => upd({ name: e.target.value })} style={ainput} />
      <div style={kicker}>Used for</div><Seg value={draft.type} options={[['Residential', 'Residential quotes'], ['Commercial', 'Commercial quotes']]} onChange={(v) => upd({ type: v })} />
      <div style={{ fontSize: 12, color: T.muted, marginTop: 6 }}>A residential quote picks the residential template, a commercial quote the commercial one. Any quote can pick another in its Quote details.</div>
      <div style={kicker}>Start again from a ready-made layout</div>
      {STARTS.map((s) => <div key={s.key} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 0', borderBottom: `1px solid ${T.border}`, flexWrap: 'wrap' }}><div style={{ flex: '1 1 180px', minWidth: 0 }}><div style={{ fontSize: 13.5, fontFamily: F.semi }}>{s.name}</div><div style={{ fontSize: 12, color: T.muted }}>{s.desc}</div></div>
        {confirm === s.key ? <><span style={{ fontSize: 12.5 }}>Replaces your blocks.</span><button data-testid={`replace-${s.key}`} style={aprimary({ height: 30, fontSize: 12.5 })} onClick={() => { const nb = s.make(); upd({ blocks: nb }); setEd({ ...ed, sel: nb[1]?.id || null, sub: 'blocks' }); setConfirm(null); }}>Replace</button><button style={abtn({ height: 30, fontSize: 12.5 })} onClick={() => setConfirm(null)}>Cancel</button></>
          : <button data-testid={`use-${s.key}`} style={abtn({ height: 30, fontSize: 12.5 })} onClick={() => setConfirm(s.key)}>Use</button>}</div>)}
      <div style={kicker}>Delete</div>
      {confirm === 'delete' ? <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}><span style={{ fontSize: 12.5 }}>Quotes that already use it keep their pages.</span><button data-testid="delete-yes" style={abtn({ height: 30, fontSize: 12.5, background: T.danger, borderColor: T.danger, color: '#fff' })} onClick={() => { setTpls(tpls.filter((t) => t.id !== draft.id)); leave(); }}>Delete</button><button style={abtn({ height: 30, fontSize: 12.5 })} onClick={() => setConfirm(null)}>Cancel</button></div>
        : <button data-testid="delete-tpl" style={{ ...link, color: T.danger }} onClick={() => setConfirm('delete')}>Delete this template</button>}
    </div>;
    body = <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '14px 0 12px' }}><button type="button" data-testid="qs-pres-back" style={link} onClick={leave}>← Templates</button><h3 data-testid="editing-name" style={{ margin: 0, fontFamily: F.display, fontWeight: 400, fontSize: 19, flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{draft.name || 'Template'}</h3>{previewBtn}</div>
      <EditorBody blocks={draft.blocks} setBlocks={(b) => upd({ blocks: b })} theme={draft.theme} setTheme={(t) => upd({ theme: t })} ed={ed} setEd={setEd} phone={phone} moreLabel="Details" more={details} />
    </div>;
    footer = <><span style={{ flex: 1, fontSize: 12, color: T.muted }}>{phone ? '' : dirty ? 'Not saved yet.' : 'Quotes already sent keep their pages.'}</span><button style={abtn()} onClick={leave}>Cancel</button><button data-testid="qs-pres-save" style={aprimary()} onClick={save}>{saved ? 'Saved ✓' : 'Save template'}</button></>;
    preview = previewFor(draft.blocks, draft.theme, ed.sel, (id) => setEd({ ...ed, sel: id, sub: 'blocks', adding: false, phoneSettings: true, preview: phone ? false : ed.preview }));
  } else {
    body = <div data-testid="qs-presentation">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 0 4px' }}><div style={{ flex: 1 }}><div style={{ fontSize: 13.5, fontFamily: F.semi }}>Add presentation pages to every new quote</div><div style={{ fontSize: 12, color: T.muted }}>Each quote can still switch them off in its Quote details.</div></div>
        <button role="switch" aria-checked={defaultOn} onClick={() => setDefaultOn(!defaultOn)} style={{ width: 38, height: 22, borderRadius: 999, border: 'none', background: defaultOn ? T.accent : T.borderStrong, position: 'relative', cursor: 'pointer', padding: 0, flexShrink: 0 }}><span style={{ position: 'absolute', top: 3, left: defaultOn ? 19 : 3, width: 16, height: 16, borderRadius: 999, background: '#fff' }} /></button></div>
      <div style={{ ...kicker, display: 'flex', alignItems: 'center', gap: 8 }}>Presentation templates <span style={{ fontFamily: F.mono, letterSpacing: 0 }}>{tpls.length}</span><span style={{ flex: 1 }} /><button data-testid="qs-pres-new" onClick={() => { setEditing('new'); setNewName(''); setStart('interior'); setEd(ed0([], phone)); }} style={abtn({ height: 30, fontSize: 12.5, letterSpacing: 0, textTransform: 'none' })}>+ New template</button></div>
      <p style={{ fontSize: 12.5, color: T.text2, margin: '0 0 10px', lineHeight: 1.45 }}>The pages your client sees with the estimate, online and in the PDF. Make one for each kind of job; every quote gets a copy it can change on its own.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {tpls.length === 0 && <div style={{ ...card, color: T.muted, fontSize: 13 }}>No templates yet. Add one and the presentation switch appears in the builder.</div>}
        {tpls.map((x) => <div key={x.id} data-testid={`tpl-${x.id}`} onClick={() => openTpl(x)} style={{ ...card, padding: 10, display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
          <div style={{ width: 84, height: 56, borderRadius: 8, overflow: 'hidden', background: T.sunken, flexShrink: 0 }}>{coverOf(x.blocks) && <img src={coverOf(x.blocks)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}</div>
          <div style={{ flex: 1, minWidth: 0 }}><div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}><span style={{ fontSize: 14, fontFamily: F.semi }}>{x.name}</span><span style={{ fontSize: 11, fontFamily: F.semi, color: T.accentInk, background: T.accentBg, borderRadius: 999, padding: '2px 8px' }}>{x.type}</span></div>
            <div style={{ fontSize: 12.5, color: T.muted }}>{describe(x.blocks)}</div></div>
          <button data-testid={`open-${x.id}`} onClick={(e) => { e.stopPropagation(); openTpl(x); }} style={abtn({ height: 30, fontSize: 12.5 })}>Open</button>
        </div>)}
      </div>
      <div style={{ ...kicker, marginTop: 24 }}>Reviews & ratings <span style={{ fontFamily: F.mono, letterSpacing: 0, textTransform: 'none' }}>{BUSINESS.ratings.length} of 3</span></div>
      <div style={{ ...card, padding: 10 }}>{BUSINESS.ratings.map((r) => <div key={r.platform} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '6px 0', fontSize: 13 }}><span style={{ width: 26, height: 26, borderRadius: 13, background: r.color, color: '#fff', fontSize: 11, fontFamily: F.semi, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{r.mark}</span><span style={{ flex: 1 }}>{r.platform}</span><span style={{ fontFamily: F.mono }}>{r.rating} ★ · {r.count}</span></div>)}
        <div style={{ fontSize: 12, color: T.muted, marginTop: 4 }}>As today. The Review ratings block shows these on every presentation.</div></div>
    </div>;
    footer = <><span style={{ flex: 1, fontSize: 12, color: T.muted }}>{phone ? '' : 'Templates and reviews save as you go'}</span><button style={abtn()} onClick={() => setOpen(false)}>Close</button></>;
  }

  return <AppFrame phone={phone} overlay={open && <Panel w={w} testId="qs-panel" header={header} body={body} footer={footer} preview={preview} onScrim={() => setOpen(false)} />}>
    <div style={{ padding: phone ? '14px 14px' : '22px 28px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><h1 style={{ margin: 0, fontFamily: F.display, fontWeight: 400, fontSize: phone ? 24 : 31, flex: 1 }}>Estimates</h1>
        <button data-testid="gear" aria-label="Quote setup" onClick={() => { setOpen(true); setTab('presentation'); }} style={abtn({ width: 40, justifyContent: 'center', padding: 0 })}>⚙</button><button style={aprimary()}>+ New estimate</button></div>
      <div style={{ ...card, marginTop: 18, padding: 0 }}>{[['EST-0073', 'Sam Taylor', 'Fairfield', '$5,926.84', 'Draft'], ['EST-0072', 'Alex Nguyen', 'Kew', '$8,410.00', 'Sent'], ['EST-0071', 'Jo Rossi', 'Ivanhoe', '$3,205.50', 'Accepted']].map((r) => <div key={r[0]} style={{ display: 'flex', gap: 12, padding: '12px 14px', borderBottom: `1px solid ${T.border}`, fontSize: 13.5, alignItems: 'center' }}><span style={{ fontFamily: F.mono, width: 80 }}>{r[0]}</span><span style={{ flex: 1 }}>{r[1]} <span style={{ color: T.muted }}>· {r[2]}</span></span>{!phone && <span style={{ fontFamily: F.mono }}>{r[3]}</span>}<span style={{ fontSize: 12, color: T.text2 }}>{r[4]}</span></div>)}</div>
      <div style={{ fontSize: 12, color: T.muted, marginTop: 10 }}>Sample list. The gear opens Quote setup.</div>
    </div>
  </AppFrame>;
}

// ---------------------------------------------------------------- 2. The quote builder › Quote details › Presentation pages
type QP = { on: boolean; tplId: string | null; blocks: Block[]; theme: Theme; changed: boolean };
function QuoteScreen({ w, tpls }: { w: number; tpls: Tpl[] }) {
  const phone = w < 768;
  const first = tpls.find((t) => t.type === 'Residential') || tpls[0] || null;
  const [qp, setQp] = React.useState<QP>(() => ({ on: !!first, tplId: first?.id || null, blocks: first ? clone(first.blocks) : [], theme: first ? { ...first.theme } : { ...theme0 }, changed: false }));
  const [drawer, setDrawer] = React.useState(true); const [editor, setEditor] = React.useState(false);
  const [ed, setEd] = React.useState<Ed>(ed0(qp.blocks, phone));
  const [ask, setAsk] = React.useState<null | string>(null);
  const tpl = tpls.find((t) => t.id === qp.tplId) || null;
  const pick = (t: Tpl) => { setQp({ ...qp, tplId: t.id, blocks: clone(t.blocks), theme: { ...t.theme }, changed: false }); setAsk(null); };
  const openEditor = (sub: Ed['sub']) => { setEd(ed0(qp.blocks, phone, sub)); setDrawer(false); setEditor(true); };
  const setBlocks = (b: Block[]) => setQp({ ...qp, blocks: b, changed: true });
  const tailor = () => {
    let a = qp.blocks.map((x) => (x.type === 'note' ? { ...x, text: CLAUDE.note[0] } : x.type === 'cover' ? { ...x, photos: [LIBRARY[0].src] } : x.type === 'similar' ? { ...x, count: 3 } : x));
    if (!a.some((x) => x.type === 'colours')) { const i = a.findIndex((x) => x.type === 'cta'); a.splice(i < 0 ? a.length : i, 0, makeBlock('colours')); }
    if (!a.some((x) => x.type === 'note')) a.splice(1, 0, { ...makeBlock('note'), text: CLAUDE.note[0] });
    setQp({ ...qp, blocks: a, changed: true });
  };

  const Sec = ({ title, children, id }: { title: string; children: React.ReactNode; id: string }) => <section data-testid={id} style={{ padding: phone ? '14px 16px' : '16px 22px', borderBottom: `1px solid ${T.border}` }}><div style={{ fontFamily: F.semi, fontSize: 14, marginBottom: 10 }}>{title}</div>{children}</section>;
  const short = (t: string) => <div style={{ fontSize: 12.5, color: T.muted }}>{t}</div>;
  const drawerEl = <div onMouseDown={() => setDrawer(false)} style={{ position: 'absolute', inset: 0, background: 'rgba(20,18,30,0.35)', zIndex: 20, display: 'flex', justifyContent: 'flex-end' }}>
    <aside data-testid="eb-drawer" onMouseDown={(e) => e.stopPropagation()} style={{ width: phone ? '100%' : 520, height: '100%', background: '#fff', display: 'flex', flexDirection: 'column', boxShadow: '-16px 0 40px rgba(0,0,0,0.18)', fontFamily: F.body, color: T.text }}>
      <div style={{ padding: phone ? '10px 6px 10px 16px' : '18px 22px 14px', borderBottom: `1px solid ${T.border}`, display: 'flex', gap: 12, alignItems: 'flex-start' }}><div style={{ flex: 1 }}><div style={{ fontFamily: F.display, fontSize: 21 }}>Quote details</div><div style={{ fontSize: 13, color: T.text2, marginTop: 3 }}>How this quote is paid, what follows it, and what the crew needs to know.</div></div><button aria-label="Close" onClick={() => setDrawer(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 20, lineHeight: 1, color: T.text2, width: 40, height: 36 }}>×</button></div>
      <div data-testid="drawer-scroll" style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
        <Sec id="ed-payments" title="Deposit & payments">{short('As today — shortened in this mock-up.')}</Sec>
        <Sec id="ed-gst" title="GST">{short('As today — shortened in this mock-up.')}</Sec>
        <Sec id="ed-presentation" title="Presentation pages">
          <label style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 13.5, minHeight: 32 }}><input type="checkbox" data-testid="ed-pres-toggle" checked={qp.on} onChange={(e) => setQp({ ...qp, on: e.target.checked })} />{qp.on ? 'On this quote' : 'Off'}</label>
          <div style={{ fontSize: 12.5, color: T.text2, margin: '6px 0 10px' }}>The pages your client sees with this estimate. Pick a template, then change it for this client if you like — the template stays as it is.</div>
          {tpls.length === 0 ? <div style={{ fontSize: 12.5, color: T.muted }}>No presentation template yet — create one under the Estimates gear › Presentation.</div>
            : <div style={{ display: 'grid', gridTemplateColumns: tpls.length > 1 && !phone ? '1fr 1fr' : '1fr', gap: 8, opacity: qp.on ? 1 : 0.5 }}>{tpls.map((t) => { const on = t.id === qp.tplId; return <button key={t.id} data-testid={`ed-tpl-${t.id}`} disabled={!qp.on} onClick={() => (on ? null : qp.changed ? setAsk(t.id) : pick(t))} style={{ textAlign: 'left', border: `1px solid ${on ? T.accent : T.border}`, background: on ? T.accentBg : '#fff', borderRadius: 10, padding: '10px 12px', cursor: qp.on ? 'pointer' : 'default' }}><div style={{ fontFamily: F.semi, fontSize: 13.5, color: T.text }}>{t.name}</div><div style={{ fontSize: 12, color: T.text2, marginTop: 2 }}>{t.type} · {describe(t.blocks)}</div></button>; })}</div>}
          {ask && <div data-testid="ask-switch" style={{ ...card, marginTop: 10, padding: 12, fontSize: 12.5 }}>Switch to “{tpls.find((t) => t.id === ask)?.name}”? The changes made for this quote go.<div style={{ display: 'flex', gap: 8, marginTop: 8 }}><button data-testid="ask-yes" style={aprimary({ height: 30, fontSize: 12.5 })} onClick={() => pick(tpls.find((t) => t.id === ask)!)}>Switch</button><button style={abtn({ height: 30, fontSize: 12.5 })} onClick={() => setAsk(null)}>Keep my changes</button></div></div>}
          {qp.on && tpl && <div data-testid="this-quote-pages" style={{ ...card, marginTop: 12, padding: 12 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div style={{ width: 48, height: 64, borderRadius: 4, flexShrink: 0, background: coverOf(qp.blocks) ? `center/cover url("${coverOf(qp.blocks)}")` : T.sunken, border: `1px solid ${T.border}` }} />
              <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontFamily: F.semi, fontSize: 13.5 }}>This quote’s pages</div><div style={{ fontSize: 12, color: T.text2, marginTop: 2 }}>From “{tpl.name}” · {describe(qp.blocks)}</div>
                <span data-testid="changed-pill" style={{ display: 'inline-block', marginTop: 6, fontSize: 11, fontFamily: F.semi, borderRadius: 999, padding: '2px 8px', color: qp.changed ? T.accentInk : T.text2, background: qp.changed ? T.accentBg : T.sunken }}>{qp.changed ? 'Changed for this quote' : 'Same as the template'}</span></div></div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
              <button data-testid="edit-this-quote" style={aprimary({ height: phone ? 40 : 34, fontSize: 12.5 })} onClick={() => openEditor('blocks')}>✎ Edit for this quote</button>
              <button data-testid="tailor-open" style={{ ...ebtn('claude', true), height: phone ? 40 : 34 }} onClick={() => openEditor('more')}>✦ Tailor with Claude</button>
            </div>
            {qp.changed && <div style={{ marginTop: 10 }}>{ask === 'reset' ? <span style={{ fontSize: 12.5 }}>Back to “{tpl.name}” as saved? <button data-testid="reset-yes" style={{ ...link, marginLeft: 6 }} onClick={() => pick(tpl)}>Reset</button> <button style={{ ...link, color: T.text2, marginLeft: 8 }} onClick={() => setAsk(null)}>Cancel</button></span> : <button data-testid="reset" style={{ ...link, color: T.text2, fontFamily: F.body }} onClick={() => setAsk('reset')}>Reset to the template</button>}</div>}
          </div>}
        </Sec>
        <Sec id="ed-crew" title="Crew notes">{short('As today — shortened in this mock-up.')}</Sec>
      </div>
      <div style={{ padding: phone ? '10px 16px' : '12px 22px', borderTop: `1px solid ${T.border}`, display: 'flex', alignItems: 'center', gap: 12 }}><span style={{ flex: 1, fontSize: 12.5, color: T.text2 }}>Payments, pages and attachments save as you change them.</span><button onClick={() => setDrawer(false)} style={aprimary()}>Done</button></div>
    </aside></div>;

  const claudeTab = <div data-testid="tailor" style={{ maxWidth: 460 }}>
    <div style={{ fontFamily: F.semi, fontSize: 15 }}>Tailor to this quote</div>
    <div style={{ fontSize: 12.5, color: T.text2, margin: '4px 0 8px', lineHeight: 1.5 }}>Claude reads {CLIENT.number} ({CLIENT.name}, {CLIENT.suburb}) — the rooms, the extras, the colours — and suggests changes for this client only. Nothing changes until you press Use this.</div>
    <ClaudeHelp title="Tailor it with Claude" variants={[CLAUDE.tailor]} render={(v) => <ul style={{ margin: 0, paddingLeft: 18 }}>{v.map((s: string, i: number) => <li key={i} style={{ marginBottom: 4 }}>{s}</li>)}</ul>} onUse={tailor} />
    <div style={{ fontSize: 12, color: T.muted, marginTop: 12 }}>Each block also has its own Claude button: write the note, the story, the questions, or pick photos.</div>
  </div>;
  const header = <><PanelTitle phone={phone} title="Presentation pages" sub={`${CLIENT.number} · ${CLIENT.name} — for this quote only. The template “${tpl?.name || ''}” stays as it is.`} onClose={() => setEditor(false)} />
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 0 12px' }}><button type="button" data-testid="back-details" style={link} onClick={() => { setEditor(false); setDrawer(true); }}>← Quote details</button><span style={{ flex: 1 }} /><button type="button" data-testid="preview-open" aria-pressed={ed.preview} onClick={() => setEd({ ...ed, preview: !ed.preview })} style={abtn({ height: 30, fontSize: 12.5, ...(ed.preview ? { borderColor: T.accent, color: T.accentInk, background: T.accentBg } : {}) })}>👁 {ed.preview ? 'Hide preview' : 'Preview'}</button></div></>;
  const body = <div style={{ paddingTop: 10 }}><EditorBody blocks={qp.blocks} setBlocks={setBlocks} theme={qp.theme} setTheme={(t) => setQp({ ...qp, theme: t, changed: true })} ed={ed} setEd={setEd} phone={phone} moreLabel="✦ Tailor with Claude" more={claudeTab} /></div>;
  const footer = <><span style={{ flex: 1, fontSize: 12, color: T.muted }}>{phone ? '' : 'Changes save as you make them, for this quote only.'}</span><button data-testid="editor-done" style={aprimary()} onClick={() => { setEditor(false); setDrawer(true); }}>Done</button></>;
  const preview = (pw: number, overlay: boolean) => (ed.preview ? <PreviewPane blocks={qp.blocks} theme={qp.theme} sel={ed.sel} onSelect={(id) => setEd({ ...ed, sel: id, sub: 'blocks', adding: false, phoneSettings: true, preview: phone ? false : ed.preview })} width={pw} device={ed.device} setDevice={(d) => setEd({ ...ed, device: d })} onClose={() => setEd({ ...ed, preview: false })} overlay={overlay} /> : null);

  return <AppFrame phone={phone} overlay={<>{drawer && drawerEl}{editor && <Panel w={w} testId="pres-panel" header={header} body={body} footer={footer} preview={preview} onScrim={() => setEditor(false)} />}</>}>
    <div style={{ background: T.bg, borderBottom: `1px solid ${T.border}`, padding: phone ? '8px 10px' : '10px 20px', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
      <button style={abtn({ height: 30, padding: '0 9px' })}>←</button><span style={{ fontFamily: F.mono, fontSize: 14 }}>{CLIENT.number}</span><span style={{ fontSize: 11, fontFamily: F.semi, color: T.text2, background: T.sunken, borderRadius: 999, padding: '2px 8px' }}>Draft</span>
      {!phone && <span style={{ fontSize: 11, fontFamily: F.semi, color: T.text2, border: `1px solid ${T.borderStrong}`, borderRadius: 999, padding: '1px 8px' }}>Interior repaint</span>}
      <span style={{ flex: 1 }} />{!phone && <span style={{ fontSize: 12, color: T.muted }}>● Saved</span>}
      <div style={{ display: 'inline-flex', background: T.sunken, borderRadius: 8, padding: 3 }}>{['✎ Builder', '◉ Client view'].map((l, i) => <span key={l} style={{ fontSize: 12, fontFamily: F.semi, padding: '4px 9px', borderRadius: 6, background: i === 0 ? '#fff' : 'transparent', boxShadow: i === 0 ? '0 1px 3px rgba(0,0,0,.12)' : 'none', color: T.text, whiteSpace: 'nowrap' }}>{phone ? l.slice(0, 1) : l}</span>)}</div>
      {!phone && <button style={abtn({ height: 30, padding: '0 10px' })}>📷</button>}
      <button data-testid="eb-details" aria-label="Quote details" title="Quote details — payments, presentation pages, crew notes" onClick={() => { setEditor(false); setDrawer(true); }} style={abtn({ height: 30, padding: '0 10px' })}>☰</button>
      {!phone && <button style={abtn({ height: 30, padding: '0 10px' })}>⋯</button>}
      <button style={aprimary({ height: 30 })}>✈ Send</button>
    </div>
    <div style={{ padding: phone ? 0 : 24 }}><div style={{ maxWidth: 860, margin: '0 auto', background: '#fff', borderRadius: phone ? 0 : 12, boxShadow: '0 2px 30px rgba(0,0,0,.06)', padding: phone ? 20 : 40, minHeight: 500 }}>
      <div style={{ fontFamily: F.display, fontSize: 26 }}>ESTIMATE</div><div style={{ fontSize: 13, color: T.muted, marginTop: 6 }}>{CLIENT.number} · {CLIENT.name} · {CLIENT.address}</div>
      {[80, 64, 72, 58, 76, 60].map((x, i) => <div key={i} style={{ height: 10, width: `${x}%`, background: T.sunken, borderRadius: 5, marginTop: 22 }} />)}
      <div style={{ fontSize: 12, color: T.muted, marginTop: 28 }}>The builder, as today. ☰ opens Quote details.</div></div></div>
  </AppFrame>;
}

// ---------------------------------------------------------------- the mock-up's own top strip
const tab = (on: boolean): React.CSSProperties => ({ flexShrink: 0, border: `1px solid ${on ? '#fff' : '#4A463F'}`, background: on ? '#fff' : 'transparent', color: on ? '#1E1C1A' : '#E9E6DF', borderRadius: 999, padding: '7px 12px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' });
function App() {
  const w = useWidth();
  const [screen, setScreen] = React.useState<'setup' | 'quote'>('setup');
  const [tpls, setTpls] = React.useState<Tpl[]>(() => [
    { id: 't1', name: 'Interior repaint', type: 'Residential', blocks: TEMPLATES[0].make(), theme: { ...theme0 } },
    { id: 't2', name: 'Commercial', type: 'Commercial', blocks: TEMPLATES[2].make(), theme: { ...theme0, font: 'clean' } },
  ]);
  return <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', fontFamily: F.body, color: T.text }}>
    <div style={{ background: '#1E1C1A', color: '#fff', padding: '10px 16px', fontFamily: 'Arial, sans-serif', flexShrink: 0 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><div style={{ fontFamily: F.display, fontSize: 16 }}>Presentation editor in the app — mock-up</div><div style={{ fontSize: 12, color: '#B9B4A8' }}>Sample business and client · photos, people, colours and Claude’s words are stand-ins</div></div>
      <div style={{ display: 'flex', gap: 6, marginTop: 8, overflowX: 'auto' }}>
        <button type="button" data-testid="screen-setup" style={tab(screen === 'setup')} onClick={() => setScreen('setup')}>1 · Templates — Estimates › ⚙ Quote setup › Presentation</button>
        <button type="button" data-testid="screen-quote" style={tab(screen === 'quote')} onClick={() => setScreen('quote')}>2 · This quote — Builder › ☰ Quote details › Presentation pages</button>
      </div>
    </div>
    <div style={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden' }}>
      {screen === 'setup' ? <SetupScreen w={w} tpls={tpls} setTpls={setTpls} /> : <QuoteScreen key={tpls.map((t) => t.id).join()} w={w} tpls={tpls} />}
    </div>
  </div>;
}
createRoot(document.getElementById('app')!).render(<App />);
