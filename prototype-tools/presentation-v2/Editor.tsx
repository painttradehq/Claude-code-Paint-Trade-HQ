// The presentation editor (office side) — Quote setup › Presentation template, and "Edit for this quote". Mock-up.
// Panels open on the right. Claude's answers here are samples; in the app they come from Claude, from the business's own words and the quote.
import React from 'react';
import { C, FONT } from '../client-view/src/components/calendar/categories';
import { ADDABLE, BLOCK_INFO, Block, BlockType, CLAUDE, CLIENT, FILL_INS, JOB_COLOURS, LIBRARY, TEMPLATES, Theme, fill, makeBlock, uid } from './data';
import { PresentationView } from './View';

export const btn = (kind: 'primary' | 'ghost' | 'claude' = 'ghost', small = false): React.CSSProperties => ({ padding: small ? '5px 10px' : '8px 13px', borderRadius: 8, fontSize: small ? 12 : 13, fontFamily: FONT.bodySemi, cursor: 'pointer', whiteSpace: 'nowrap',
  border: `1px solid ${kind === 'ghost' ? C.border : 'transparent'}`, background: kind === 'primary' ? C.accent : kind === 'claude' ? '#F3EEFF' : '#fff', color: kind === 'primary' ? '#fff' : kind === 'claude' ? '#5B3FB8' : C.text, display: 'inline-flex', alignItems: 'center', gap: 6 });
export const input: React.CSSProperties = { width: '100%', boxSizing: 'border-box', border: `1px solid ${C.border}`, borderRadius: 8, padding: '8px 10px', fontSize: 13.5, fontFamily: FONT.body, color: C.text, background: '#fff' };
export const label: React.CSSProperties = { fontSize: 11, letterSpacing: 0.6, textTransform: 'uppercase', color: C.textMuted, fontFamily: FONT.bodySemi, margin: '14px 0 6px' };
const seg = (on: boolean): React.CSSProperties => ({ flex: 1, border: 0, cursor: 'pointer', borderRadius: 7, padding: '7px 8px', fontSize: 12.5, fontFamily: FONT.bodySemi, background: on ? '#fff' : 'transparent', color: on ? C.text : C.textSecondary, boxShadow: on ? '0 1px 3px rgba(0,0,0,.1)' : 'none' });
export const Seg = ({ value, options, onChange }: { value: any; options: [any, string][]; onChange: (v: any) => void }) => <div style={{ display: 'flex', gap: 2, background: C.sunken, border: `1px solid ${C.border}`, borderRadius: 9, padding: 3 }}>{options.map(([v, l]) => <button key={String(v)} type="button" style={seg(value === v)} onClick={() => onChange(v)}>{l}</button>)}</div>;

/** Claude's help in a panel: "Write with Claude" → thinking → a suggestion with Use / Try again / Dismiss. */
export function ClaudeHelp({ title, variants, render, onUse }: { title: string; variants: any[]; render: (v: any) => React.ReactNode; onUse: (v: any) => void }) {
  const [state, setState] = React.useState<'idle' | 'thinking' | 'shown'>('idle'); const [i, setI] = React.useState(0);
  const go = (next: number) => { setState('thinking'); setTimeout(() => { setI(next % variants.length); setState('shown'); }, 1100); };
  if (state === 'idle') return <button type="button" data-testid="claude-btn" style={{ ...btn('claude', true), marginTop: 8 }} onClick={() => go(0)}>✦ {title}</button>;
  return <div data-testid="claude-card" style={{ marginTop: 10, border: '1px solid #DCD0FA', background: '#FAF7FF', borderRadius: 10, padding: 12 }}>
    <div style={{ fontSize: 11.5, fontFamily: FONT.bodySemi, color: '#5B3FB8', marginBottom: 6 }}>✦ Claude</div>
    {state === 'thinking' ? <div style={{ fontSize: 13, color: C.textSecondary }}>Writing from your business details and this quote…</div> : <>
      <div style={{ fontSize: 13, lineHeight: 1.55, color: C.text }}>{render(variants[i])}</div>
      <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
        <button type="button" data-testid="claude-use" style={btn('primary', true)} onClick={() => { onUse(variants[i]); setState('idle'); }}>Use this</button>
        <button type="button" style={btn('ghost', true)} onClick={() => go(i + 1)}>Try again</button>
        <button type="button" style={btn('ghost', true)} onClick={() => setState('idle')}>Dismiss</button>
      </div></>}
  </div>;
}

const FillIns = ({ onAdd }: { onAdd: (k: string) => void }) => <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}><span style={{ fontSize: 11.5, color: C.textMuted, alignSelf: 'center' }}>Fill-ins:</span>{FILL_INS.map((f) => <button key={f.key} type="button" style={{ ...btn('ghost', true), padding: '3px 8px', fontSize: 11.5 }} onClick={() => onAdd(f.key)}>{f.label}</button>)}</div>;

function PhotoPicker({ b, set }: { b: Block; set: (p: Partial<Block>) => void }) {
  const [open, setOpen] = React.useState(false); const single = b.type !== 'grid';
  const photos = b.photos || [];
  return <div>
    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{photos.map((p, i) => <div key={i} style={{ position: 'relative' }}><img src={p} alt="" style={{ width: 64, height: 46, objectFit: 'cover', borderRadius: 6, display: 'block' }} />
      {!single && <button type="button" aria-label="Remove photo" onClick={() => set({ photos: photos.filter((_, k) => k !== i), captions: (b.captions || []).filter((_, k) => k !== i) })} style={{ position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: 9, border: 0, background: C.text, color: '#fff', fontSize: 11, cursor: 'pointer', lineHeight: '18px', padding: 0 }}>×</button>}</div>)}</div>
    <button type="button" style={{ ...btn('ghost', true), marginTop: 8 }} onClick={() => setOpen(!open)}>{open ? 'Done' : single ? 'Change photo' : 'Add photos'}</button>
    {open && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginTop: 8 }}>{LIBRARY.map((p) => <button key={p.id} type="button" title={p.job} onClick={() => single ? set({ photos: [p.src] }) : photos.length < 8 && set({ photos: [...photos, p.src], captions: [...(b.captions || []), ''] })} style={{ border: photos.includes(p.src) ? `2px solid ${C.accent}` : `1px solid ${C.border}`, padding: 0, borderRadius: 6, overflow: 'hidden', cursor: 'pointer', background: '#fff' }}><img src={p.src} alt={p.job} style={{ width: '100%', height: 48, objectFit: 'cover', display: 'block' }} /></button>)}
      <div style={{ gridColumn: '1 / -1', fontSize: 11.5, color: C.textMuted }}>Your photo library: photos from your jobs and uploads. Up to 30 across the presentation.</div></div>}
  </div>;
}

function Items({ b, set, fields }: { b: Block; set: (p: Partial<Block>) => void; fields: [string, string, boolean?][] }) {
  const items = b.items || [];
  const upd = (i: number, k: string, v: string) => set({ items: items.map((it, j) => (j === i ? { ...it, [k]: v } : it)) });
  return <div>{items.map((it, i) => <div key={i} style={{ border: `1px solid ${C.border}`, borderRadius: 9, padding: 10, marginBottom: 8, background: '#fff' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}><span style={{ fontSize: 11.5, color: C.textMuted, fontFamily: FONT.bodySemi }}>{i + 1}</span><button type="button" aria-label="Remove" style={{ border: 0, background: 'transparent', color: C.textMuted, cursor: 'pointer', fontSize: 15 }} onClick={() => set({ items: items.filter((_, j) => j !== i) })}>×</button></div>
    {fields.map(([k, ph, long]) => long ? <textarea key={k} value={it[k] || ''} placeholder={ph} onChange={(e) => upd(i, k, e.target.value)} style={{ ...input, height: 58, marginTop: 4, resize: 'vertical' }} /> : <input key={k} value={it[k] || ''} placeholder={ph} onChange={(e) => upd(i, k, e.target.value)} style={{ ...input, marginTop: 4 }} />)}
  </div>)}<button type="button" style={btn('ghost', true)} onClick={() => set({ items: [...items, Object.fromEntries(fields.map(([k]) => [k, '']))] })}>+ Add</button></div>;
}

export function BlockPanel({ b, set }: { b: Block; set: (p: Partial<Block>) => void }) {
  const info = BLOCK_INFO[b.type];
  const addFill = (k: string, field: 'text' | 'heading' = 'text') => set({ [field]: `${(b as any)[field] || ''}${(b as any)[field] ? ' ' : ''}${k}` } as any);
  return <div>
    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}><span style={{ width: 34, height: 34, borderRadius: 9, background: C.accentBg, color: C.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>{info.icon}</span><div><div style={{ fontFamily: FONT.bodySemi, fontSize: 15 }}>{info.label}</div><div style={{ fontSize: 12, color: C.textMuted }}>{info.desc}</div></div></div>
    {b.type === 'break' ? <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 14 }}>Everything after this starts on a new page in the PDF. Online it makes no difference.</div> : <>
    {b.type !== 'ratings' || true ? <><div style={label}>Heading</div><input value={b.heading || ''} onChange={(e) => set({ heading: e.target.value })} style={input} placeholder="No heading" />{(b.type === 'cover' || b.type === 'cta' || b.type === 'note') && <FillIns onAdd={(k) => addFill(k, 'heading')} />}</> : null}
    {b.type !== 'cover' && <><div style={label}>Background</div><Seg value={b.bg || 'white'} options={[['white', 'White'], ['tint', 'Light tint'], ['brand', 'Your colour']]} onChange={(v) => set({ bg: v })} /></>}
    {['cover', 'hero', 'grid', 'story'].includes(b.type) && <><div style={label}>{b.type === 'grid' ? 'Photos' : 'Photo'}</div><PhotoPicker b={b} set={set} />
      {b.type === 'grid' && <ClaudeHelp title="Pick photos for this job with Claude" variants={[CLAUDE.photos]} render={(v) => <><div>{v.why}</div><div style={{ display: 'flex', gap: 4, marginTop: 8 }}>{v.pick.map((id: string) => <img key={id} src={LIBRARY.find((p) => p.id === id)!.src} alt="" style={{ width: 52, height: 38, objectFit: 'cover', borderRadius: 5 }} />)}</div></>} onUse={(v) => set({ photos: v.pick.map((id: string) => LIBRARY.find((p) => p.id === id)!.src), captions: v.pick.map((id: string) => LIBRARY.find((p) => p.id === id)!.tags[1] || '') })} />}</>}
    {b.type === 'grid' && <><div style={label}>Photos across</div><Seg value={b.cols || 2} options={[[2, '2'], [3, '3'], [4, '4']]} onChange={(v) => set({ cols: v })} /></>}
    {b.type === 'story' && <><div style={label}>Photo on the</div><Seg value={b.side || 'right'} options={[['left', 'Left'], ['right', 'Right']]} onChange={(v) => set({ side: v })} /></>}
    {b.type === 'cover' && <><div style={label}>Show</div><label style={{ display: 'flex', gap: 8, fontSize: 13.5, alignItems: 'center' }}><input type="checkbox" checked={b.showDate !== false} onChange={(e) => set({ showDate: e.target.checked })} />Estimate number and date</label><div style={{ fontSize: 12, color: C.textMuted, marginTop: 6 }}>Your logo, business details and the client's name and address come from the app.</div></>}
    {(b.type === 'story' || b.type === 'note' || b.type === 'cta') && <><div style={label}>Words</div><textarea value={b.text || ''} onChange={(e) => set({ text: e.target.value })} style={{ ...input, height: 120, resize: 'vertical' }} />
      <FillIns onAdd={(k) => addFill(k)} />
      {b.text && /\{/.test(b.text) && <div style={{ fontSize: 12, color: C.textMuted, marginTop: 6 }}>The client sees: “{fill(b.text).slice(0, 90)}{fill(b.text).length > 90 ? '…' : ''}”</div>}
      {b.type === 'story' && <ClaudeHelp title="Write it with Claude" variants={CLAUDE.story} render={(v) => v} onUse={(v) => set({ text: v })} />}
      {b.type === 'note' && <ClaudeHelp title="Draft a note from this quote with Claude" variants={CLAUDE.note} render={(v) => fill(v)} onUse={(v) => set({ text: v })} />}</>}
    {b.type === 'cta' && <><div style={label}>Button</div><input value={b.button || ''} onChange={(e) => set({ button: e.target.value })} style={input} /></>}
    {b.type === 'process' && <><div style={label}>Steps</div><Items b={b} set={set} fields={[['title', 'Step'], ['text', 'What happens', true]]} /><ClaudeHelp title="Suggest steps with Claude" variants={CLAUDE.process} render={(v) => <ol style={{ margin: 0, paddingLeft: 18 }}>{v.map((s: any, i: number) => <li key={i}><b>{s.title}</b> — {s.text}</li>)}</ol>} onUse={(v) => set({ items: v })} /></>}
    {b.type === 'why' && <><div style={label}>Points</div><Items b={b} set={set} fields={[['icon', 'Icon (emoji)'], ['title', 'Point'], ['text', 'One line']]} /><ClaudeHelp title="Write these with Claude" variants={CLAUDE.why} render={(v) => <ul style={{ margin: 0, paddingLeft: 18 }}>{v.map((s: any, i: number) => <li key={i}><b>{s.title}</b> — {s.text}</li>)}</ul>} onUse={(v) => set({ items: v })} /></>}
    {b.type === 'badges' && <><div style={label}>Badges</div><Items b={b} set={set} fields={[['icon', 'Icon (emoji)'], ['title', 'Guarantee, licence or membership'], ['text', 'One line']]} /></>}
    {b.type === 'team' && <><div style={label}>People</div><Items b={b} set={set} fields={[['name', 'Name'], ['role', 'Role']]} /><div style={{ fontSize: 12, color: C.textMuted, marginTop: 6 }}>Photos come from each person's profile, or upload one.</div></>}
    {b.type === 'testimonials' && <><div style={label}>Testimonials</div><Items b={b} set={set} fields={[['quote', 'What they said', true], ['name', 'First name'], ['suburb', 'Suburb']]} /></>}
    {b.type === 'faq' && <><div style={label}>Questions</div><Items b={b} set={set} fields={[['q', 'Question'], ['a', 'Answer', true]]} /><ClaudeHelp title="Suggest questions with Claude" variants={CLAUDE.faq} render={(v) => v.map((s: any, i: number) => <div key={i} style={{ marginBottom: 6 }}><b>{s.q}</b><br />{s.a}</div>)} onUse={(v) => set({ items: v })} /></>}
    {b.type === 'video' && <><div style={label}>Video link</div><input value={b.url || ''} onChange={(e) => set({ url: e.target.value })} style={input} placeholder="YouTube or Google Drive link" /><div style={label}>Caption</div><input value={(b.captions || [])[0] || ''} onChange={(e) => set({ captions: [e.target.value] })} style={input} /></>}
    {b.type === 'ratings' && <div style={{ fontSize: 13, color: C.textSecondary, marginTop: 14 }}>Your ratings come from Quote setup › Reviews & ratings, so they stay up to date on every presentation.</div>}
    {b.type === 'colours' && <><div style={{ fontSize: 13, color: C.textSecondary, marginTop: 14 }}>Filled from this quote's Products and colours:</div>{JOB_COLOURS.map((c) => <div key={c.name} style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 }}><span style={{ width: 22, height: 22, borderRadius: 5, background: c.hex, border: `1px solid ${C.border}` }} /><span style={{ fontSize: 13 }}>{c.name} · <span style={{ color: C.textMuted }}>{c.where}</span></span></div>)}</>}
    {b.type === 'similar' && <><div style={label}>How many</div><Seg value={b.count || 3} options={[[3, '3 jobs'], [6, '6 jobs']]} onChange={(v) => set({ count: v })} /><div style={{ fontSize: 12.5, color: C.textSecondary, marginTop: 10 }}>Picked automatically from your past jobs of the same type as the quote ({CLIENT.job_type}), nearest first, using the jobs' photos.</div></>}
    </>}
  </div>;
}

const SWATCH = [['#4B3E86', 'Your colour'], ['#2E6B5E', ''], ['#B5532F', ''], ['#1F3A5F', ''], ['#3D3A36', ''], ['#8A5A2B', '']];
export function LookPanel({ theme, setTheme }: { theme: Theme; setTheme: (t: Theme) => void }) {
  return <><div style={{ fontFamily: FONT.bodySemi, fontSize: 15 }}>Look</div>
      <div style={label}>Colour</div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>{SWATCH.map(([c, l]) => <button key={c} type="button" aria-label={l || c} title={l || c} onClick={() => setTheme({ ...theme, accent: c })} style={{ width: 30, height: 30, borderRadius: 15, background: c, border: theme.accent === c ? `3px solid ${C.text}` : '3px solid #fff', boxShadow: '0 0 0 1px ' + C.border, cursor: 'pointer' }} />)}
        <input value={theme.accent} onChange={(e) => /^#[0-9a-fA-F]{0,6}$/.test(e.target.value) && setTheme({ ...theme, accent: e.target.value.length === 7 ? e.target.value : theme.accent })} style={{ ...input, width: 96 }} aria-label="Colour code" /></div>
      <div style={{ fontSize: 12, color: C.textMuted, marginTop: 6 }}>Starts as your colour from Quote setup › Quote PDF.</div>
      <div style={label}>Fonts</div>
      {([['classic', 'Classic', 'Serif headings, clean text', FONT.display, {}], ['clean', 'Clean', 'One modern font throughout', FONT.bodySemi, {}], ['bold', 'Bold', 'Big serif capitals', FONT.display, { textTransform: 'uppercase', letterSpacing: 1 }]] as any[]).map(([k, n, d, f, extra]) => <button key={k} type="button" onClick={() => setTheme({ ...theme, font: k })} style={{ display: 'block', width: '100%', textAlign: 'left', border: theme.font === k ? `2px solid ${C.accent}` : `1px solid ${C.border}`, borderRadius: 9, background: '#fff', padding: '10px 12px', marginBottom: 6, cursor: 'pointer' }}><span style={{ display: 'block', fontFamily: f, fontSize: 18, color: C.text, ...extra }}>{n}</span><span style={{ fontSize: 12, color: C.textMuted }}>{d}</span></button>)}
      <div style={{ fontSize: 12, color: C.textMuted, marginTop: 6 }}>Each block also has its own background: white, a light tint or your colour.</div></>;
}

export function Editor({ mode, blocks, setBlocks, theme, setTheme, width }: { mode: 'template' | 'quote'; blocks: Block[]; setBlocks: (b: Block[]) => void; theme: Theme; setTheme: (t: Theme) => void; width: number }) {
  const [sel, setSel] = React.useState<string | null>(blocks[1]?.id || null);
  const [panel, setPanel] = React.useState<'block' | 'add' | 'look' | 'templates' | 'tailor'>('block');
  const [device, setDevice] = React.useState<'desktop' | 'phone' | 'pdf'>('desktop');
  const [confirmTpl, setConfirmTpl] = React.useState<string | null>(null);
  const [saved, setSaved] = React.useState(false);
  const [tab, setTab] = React.useState<'blocks' | 'preview' | 'panel'>('preview');
  const small = width < 1000;
  const b = blocks.find((x) => x.id === sel) || null;
  const set = (p: Partial<Block>) => b && setBlocks(blocks.map((x) => (x.id === b.id ? { ...x, ...p } : x)));
  const move = (i: number, d: number) => { const j = i + d; if (j < 1 || j >= blocks.length) return; const a = blocks.slice(); [a[i], a[j]] = [a[j], a[i]]; setBlocks(a); };
  const pick = (id: string) => { setSel(id); setPanel('block'); if (small) setTab('panel'); };
  const add = (t: BlockType) => { const nb = makeBlock(t); const i = Math.max(1, blocks.findIndex((x) => x.id === sel) + 1); const a = blocks.slice(); a.splice(i, 0, nb); setBlocks(a); setSel(nb.id); setPanel('block'); };

  const list = <div data-testid="block-list" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
    <div style={{ ...label, marginTop: 0 }}>Blocks · {blocks.filter((x) => x.type !== 'break').length}</div>
    {blocks.map((x, i) => { const info = BLOCK_INFO[x.type]; const on = x.id === sel; const fixed = x.type === 'cover';
      return <div key={x.id} onClick={() => pick(x.id)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '7px 8px', borderRadius: 9, cursor: 'pointer', background: on ? C.accentBg : x.type === 'break' ? 'transparent' : '#fff', border: `1px ${x.type === 'break' ? 'dashed' : 'solid'} ${on ? C.accent : C.border}` }}>
        <span style={{ width: 24, textAlign: 'center', color: on ? C.accent : C.textSecondary }}>{info.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontSize: 12.5, fontFamily: FONT.bodySemi, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{info.label}</div>{x.heading && x.type !== 'break' ? <div style={{ fontSize: 11.5, color: C.textMuted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{fill(x.heading)}</div> : null}</div>
        {!fixed && <span style={{ display: 'flex', gap: 1 }} onClick={(e) => e.stopPropagation()}>
          {[['↑', () => move(i, -1), 'Move up'], ['↓', () => move(i, 1), 'Move down'], ['⧉', () => { const c = { ...x, id: uid() }; const a = blocks.slice(); a.splice(i + 1, 0, c); setBlocks(a); }, 'Duplicate'], ['×', () => { setBlocks(blocks.filter((y) => y.id !== x.id)); if (on) setSel(null); }, 'Remove']].map(([t, f, l]: any) => <button key={l} type="button" aria-label={l} title={l} onClick={f} style={{ width: 22, height: 22, border: 0, background: 'transparent', cursor: 'pointer', color: C.textSecondary, fontSize: 13, padding: 0 }}>{t}</button>)}
        </span>}
      </div>; })}
    <button type="button" data-testid="add-block" style={{ ...btn('ghost'), justifyContent: 'center', borderStyle: 'dashed', marginTop: 4 }} onClick={() => { setPanel('add'); if (small) setTab('panel'); }}>+ Add a block</button>
  </div>;

  const right = <div data-testid="side-panel">
    {panel === 'block' && (b ? <BlockPanel key={b.id} b={b} set={set} /> : <div style={{ fontSize: 13, color: C.textSecondary }}>Pick a block on the left or in the preview to change it.</div>)}
    {panel === 'add' && <><div style={{ fontFamily: FONT.bodySemi, fontSize: 15, marginBottom: 10 }}>Add a block</div>{ADDABLE.map((t) => <button key={t} type="button" data-testid={`add-${t}`} onClick={() => add(t)} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', width: '100%', textAlign: 'left', border: `1px solid ${C.border}`, borderRadius: 9, background: '#fff', padding: '9px 10px', marginBottom: 6, cursor: 'pointer' }}><span style={{ width: 24, color: C.accent, textAlign: 'center' }}>{BLOCK_INFO[t].icon}</span><span><span style={{ display: 'block', fontSize: 13, fontFamily: FONT.bodySemi, color: C.text }}>{BLOCK_INFO[t].label}</span><span style={{ fontSize: 12, color: C.textMuted }}>{BLOCK_INFO[t].desc}</span></span></button>)}</>}
    {panel === 'look' && <LookPanel theme={theme} setTheme={setTheme} />}
    {panel === 'templates' && <><div style={{ fontFamily: FONT.bodySemi, fontSize: 15, marginBottom: 4 }}>Ready-made templates</div><div style={{ fontSize: 12.5, color: C.textSecondary, marginBottom: 10 }}>Start from one, then make it yours. Save your own as templates too.</div>
      {TEMPLATES.map((t) => <div key={t.key} style={{ border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, marginBottom: 8, background: '#fff' }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 14 }}>{t.name}</div><div style={{ fontSize: 12.5, color: C.textMuted, margin: '2px 0 8px' }}>{t.desc} · {t.make().filter((x) => x.type !== 'break').length} blocks</div>
        {confirmTpl === t.key ? <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}><span style={{ fontSize: 12.5 }}>This replaces your blocks.</span><button type="button" style={btn('primary', true)} onClick={() => { const nb = t.make(); setBlocks(nb); setSel(nb[1]?.id || null); setConfirmTpl(null); setPanel('block'); }}>Replace</button><button type="button" style={btn('ghost', true)} onClick={() => setConfirmTpl(null)}>Cancel</button></div>
          : <button type="button" style={btn('ghost', true)} onClick={() => setConfirmTpl(t.key)}>Use this template</button>}</div>)}</>}
    {panel === 'tailor' && <><div style={{ fontFamily: FONT.bodySemi, fontSize: 15 }}>Tailor to this quote</div><div style={{ fontSize: 12.5, color: C.textSecondary, margin: '4px 0 8px' }}>Claude reads {CLIENT.number} ({CLIENT.name}, {CLIENT.suburb}) and your template, and suggests changes for this client only. Your template stays as it is.</div>
      <ClaudeHelp title="Tailor it with Claude" variants={[CLAUDE.tailor]} render={(v) => <ul style={{ margin: 0, paddingLeft: 18 }}>{v.map((s: string, i: number) => <li key={i} style={{ marginBottom: 4 }}>{s}</li>)}</ul>} onUse={() => {
        let a = blocks.map((x) => x.type === 'note' ? { ...x, text: CLAUDE.note[0] } : x.type === 'cover' ? { ...x, photos: [LIBRARY[0].src] } : x.type === 'similar' ? { ...x, count: 3 } : x);
        if (!a.some((x) => x.type === 'colours')) { const i = a.findIndex((x) => x.type === 'cta'); a.splice(i < 0 ? a.length : i, 0, makeBlock('colours')); }
        if (!a.some((x) => x.type === 'note')) a.splice(1, 0, { ...makeBlock('note'), text: CLAUDE.note[0] });
        setBlocks(a); }} /></>}
  </div>;

  const preview = <div style={{ background: C.sunken, borderRadius: 12, padding: device === 'phone' ? '16px 0' : 16, minHeight: 400 }}>
    {device === 'phone' ? <div style={{ width: 390, maxWidth: '100%', margin: '0 auto', border: '8px solid #1E1C1A', borderRadius: 28, overflow: 'hidden', background: '#fff' }}><PresentationView blocks={blocks} theme={theme} mode="web" narrow selected={sel} onSelect={pick} /></div>
      : <PresentationView blocks={blocks} theme={theme} mode={device === 'pdf' ? 'pdf' : 'web'} narrow={width < 700} selected={sel} onSelect={pick} />}
  </div>;

  const toolbar = <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', padding: '12px 16px', borderBottom: `1px solid ${C.border}`, background: '#fff', position: 'sticky', top: 0, zIndex: 5 }}>
    <div style={{ flex: '1 1 220px', minWidth: 0 }}><div style={{ fontFamily: FONT.display, fontSize: 18 }}>{mode === 'template' ? 'Interior repaint' : `${CLIENT.number} · ${CLIENT.name}`}</div><div style={{ fontSize: 12, color: C.textMuted }}>{mode === 'template' ? 'Quote setup › Presentation · template' : 'Presentation for this quote only · from the template “Interior repaint”'}</div></div>
    {mode === 'quote' && <button type="button" data-testid="tailor-btn" style={btn('claude')} onClick={() => { setPanel('tailor'); if (small) setTab('panel'); }}>✦ Tailor to this quote</button>}
    <button type="button" style={btn('ghost')} onClick={() => { setPanel('templates'); if (small) setTab('panel'); }}>Templates</button>
    <button type="button" style={btn('ghost')} onClick={() => { setPanel('look'); if (small) setTab('panel'); }}>Look</button>
    <Seg value={device} options={[['desktop', 'Desktop'], ['phone', 'Phone'], ['pdf', 'PDF']]} onChange={setDevice} />
    <button type="button" style={btn('primary')} onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 1600); }}>{saved ? 'Saved ✓' : 'Save'}</button>
  </div>;

  if (small) return <div data-testid="editor" style={{ background: C.bg, minHeight: '100%' }}>{toolbar}
    <div style={{ padding: '10px 12px 0' }}><Seg value={tab} options={[['blocks', 'Blocks'], ['preview', 'Preview'], ['panel', 'Settings']]} onChange={setTab} /></div>
    <div style={{ padding: 12 }}>{tab === 'blocks' ? list : tab === 'preview' ? preview : right}</div></div>;
  return <div data-testid="editor" style={{ background: C.bg, minHeight: '100%' }}>{toolbar}
    <div style={{ display: 'grid', gridTemplateColumns: '250px minmax(0, 1fr) 360px', gap: 16, padding: 16, alignItems: 'start' }}>
      <div style={{ position: 'sticky', top: 76, maxHeight: 'calc(100vh - 96px)', overflowY: 'auto' }}>{list}</div>
      <div>{preview}</div>
      <div style={{ position: 'sticky', top: 76, maxHeight: 'calc(100vh - 96px)', overflowY: 'auto', background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>{right}</div>
    </div></div>;
}
