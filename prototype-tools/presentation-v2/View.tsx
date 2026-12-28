// The new presentation as the client sees it — online (web) and as the PDF (A4 pages). Mock-up.
import React from 'react';
import { C, FONT } from '../client-view/src/components/calendar/categories';
import { Block, BLOCK_INFO, BUSINESS, CLIENT, JOB_COLOURS, LIBRARY, LOGO, Theme, fill } from './data';

export type ViewProps = { blocks: Block[]; theme: Theme; mode: 'web' | 'pdf'; narrow?: boolean; selected?: string | null; onSelect?: (id: string) => void; onAccept?: () => void };

const tint = (hex: string, a: number) => { const h = hex.replace('#', ''); const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return `rgba(${r},${g},${b},${a})`; };
const headFont = (t: Theme) => (t.font === 'clean' ? FONT.bodySemi : FONT.display);
const headCase = (t: Theme): React.CSSProperties => (t.font === 'bold' ? { textTransform: 'uppercase', letterSpacing: 1.2 } : {});
const qr = (seed: string) => { // a stand-in QR pattern (not a real code)
  let s = 0; for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0; const cells: string[] = [];
  for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const f = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13); s = (s * 1103515245 + 12345) >>> 0; const on = f ? (x % 6 === 0 || y % 6 === 0 || (x > 13 ? (x - 14) : x) % 6 === 0 || ((x > 1 && x < 5 && y > 1 && y < 5) || (x > 15 && x < 19 && y > 1 && y < 5) || (x > 1 && x < 5 && y > 15 && y < 19))) : (s >> 16) & 1; if (on) cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`); }
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 23 23"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><g fill="#1E1C1A">${cells.join('')}</g></svg>`);
};

export function PresentationView({ blocks, theme, mode, narrow, selected, onSelect, onAccept }: ViewProps) {
  const [zoom, setZoom] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState<Record<string, boolean>>({});
  const [ba, setBa] = React.useState<Record<string, number>>({});
  const [playing, setPlaying] = React.useState<Record<string, boolean>>({});
  const pdf = mode === 'pdf'; const A = theme.accent;
  const H = (t: string | undefined, onBrand = false, size = 26) => t ? <div style={{ fontFamily: headFont(theme), fontSize: pdf ? size * 0.78 : narrow ? size * 0.85 : size, lineHeight: 1.2, margin: '0 0 16px', color: onBrand ? '#fff' : C.text, ...headCase(theme) }}>{fill(t)}</div> : null;
  const P = (t: string | undefined, onBrand = false) => t ? <p style={{ margin: 0, fontSize: pdf ? 11 : 15, lineHeight: 1.65, color: onBrand ? 'rgba(255,255,255,.9)' : C.textSecondary, whiteSpace: 'pre-wrap' }}>{fill(t)}</p> : null;
  const img = (src: string, h: number, cap?: string, key?: any, zoomable = true) => <div key={key} onClick={(e) => { if (!pdf && zoomable && !onSelect) { e.stopPropagation(); setZoom(src); } }} style={{ position: 'relative', height: pdf ? h * 0.62 : narrow ? Math.min(h, 240) : h, borderRadius: 12, overflow: 'hidden', background: '#EEE', cursor: !pdf && zoomable ? 'zoom-in' : undefined }}>
    <img src={src} alt={cap || ''} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
    {cap ? <span style={{ position: 'absolute', left: 10, bottom: 9, fontSize: pdf ? 9 : 12, color: '#fff', background: 'rgba(0,0,0,.42)', padding: '2px 8px', borderRadius: 6 }}>{cap}</span> : null}
  </div>;
  const cols = (n: number) => ({ display: 'grid', gridTemplateColumns: narrow ? '1fr' : `repeat(${n}, minmax(0, 1fr))`, gap: pdf ? 8 : 12 } as React.CSSProperties);

  const body = (b: Block): React.ReactNode => {
    const onBrand = b.bg === 'brand';
    switch (b.type) {
      case 'cover': return <div style={{ position: 'relative', ...(pdf ? { aspectRatio: '210 / 297' } : { minHeight: narrow ? 520 : 600 }), borderRadius: pdf ? 0 : 16, overflow: 'hidden', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <img src={(b.photos || [])[0]} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(0,0,0,.25) 0%, rgba(0,0,0,.05) 35%, ${tint(A, 0.92)} 100%)` }} />
        <div style={{ position: 'relative', padding: narrow ? 20 : 34, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ background: '#fff', borderRadius: 12, padding: 8 }}><img src={LOGO} alt="" style={{ height: narrow ? 40 : 52, display: 'block' }} /></div>
          <div style={{ textAlign: 'right', fontSize: pdf ? 10 : 12.5, opacity: 0.9, lineHeight: 1.6 }}>{CLIENT.number}{b.showDate !== false ? <><br />{CLIENT.date}</> : null}</div>
        </div>
        <div style={{ position: 'relative', padding: narrow ? '20px 20px 26px' : '30px 34px 38px' }}>
          <div style={{ fontSize: pdf ? 10 : 12, letterSpacing: 1.6, textTransform: 'uppercase', opacity: 0.85 }}>Prepared for {CLIENT.name}</div>
          <div style={{ fontFamily: headFont(theme), fontSize: pdf ? 34 : narrow ? 30 : 44, lineHeight: 1.1, margin: '10px 0 12px', ...headCase(theme) }}>{fill(b.heading)}</div>
          <div style={{ fontSize: pdf ? 11 : 14, opacity: 0.92 }}>{CLIENT.address}</div>
          <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px solid rgba(255,255,255,.35)', fontSize: pdf ? 10 : 12.5, opacity: 0.9 }}>{BUSINESS.name} · {BUSINESS.phone} · {BUSINESS.email}</div>
        </div>
      </div>;
      case 'hero': return <>{H(b.heading, onBrand)}{img((b.photos || [])[0], 420, (b.captions || [])[0])}</>;
      case 'grid': return <>{H(b.heading, onBrand)}<div style={cols(b.cols || 2)}>{(b.photos || []).map((p, i) => img(p, b.cols === 4 ? 170 : b.cols === 3 ? 210 : 250, (b.captions || [])[i], i))}</div></>;
      case 'beforeAfter': {
        const [bef, aft] = b.photos || []; const v = ba[b.id] ?? 50;
        if (pdf) return <>{H(b.heading, onBrand)}<div style={cols(2)}>{img(bef, 300, 'Before', 1, false)}{img(aft, 300, 'After', 2, false)}</div></>;
        return <>{H(b.heading, onBrand)}<div style={{ position: 'relative', height: narrow ? 240 : 400, borderRadius: 12, overflow: 'hidden', userSelect: 'none' }}>
          <img src={aft} alt="After" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${100 - v}% 0 0)` }}><img src={bef} alt="Before" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${v}%`, width: 3, marginLeft: -1.5, background: '#fff', boxShadow: '0 0 8px rgba(0,0,0,.3)' }}><div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 38, height: 38, borderRadius: 19, background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: C.text }}>⇆</div></div>
          <span style={{ position: 'absolute', left: 12, top: 12, fontSize: 12, color: '#fff', background: 'rgba(0,0,0,.45)', padding: '3px 9px', borderRadius: 6 }}>Before</span>
          <span style={{ position: 'absolute', right: 12, top: 12, fontSize: 12, color: '#fff', background: 'rgba(0,0,0,.45)', padding: '3px 9px', borderRadius: 6 }}>After</span>
          <input type="range" min={0} max={100} value={v} aria-label="Slide to compare before and after" onClick={(e) => e.stopPropagation()} onChange={(e) => setBa({ ...ba, [b.id]: Number(e.target.value) })} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0, cursor: 'ew-resize', margin: 0 }} />
        </div><div style={{ fontSize: 12, color: onBrand ? 'rgba(255,255,255,.8)' : C.textMuted, marginTop: 8 }}>Slide to compare</div></>;
      }
      case 'story': {
        const photo = <div style={{ flex: '1 1 260px', minWidth: 0 }}>{img((b.photos || [])[0], 320)}</div>;
        const words = <div style={{ flex: '1 1 260px', minWidth: 0 }}>{H(b.heading, onBrand)}{P(b.text, onBrand)}</div>;
        return <div style={{ display: 'flex', flexWrap: 'wrap', gap: pdf ? 16 : 28, alignItems: 'center', flexDirection: b.side === 'left' ? 'row' : 'row-reverse' }}>{photo}{words}</div>;
      }
      case 'process': return <>{H(b.heading, onBrand)}<div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : `repeat(${Math.min((b.items || []).length, pdf ? 5 : 5)}, minmax(0, 1fr))`, gap: pdf ? 10 : 14 }}>
        {(b.items || []).map((it, i) => <div key={i} style={{ position: 'relative' }}>
          <div style={{ width: pdf ? 26 : 34, height: pdf ? 26 : 34, borderRadius: 20, background: onBrand ? '#fff' : A, color: onBrand ? A : '#fff', fontFamily: FONT.bodySemi, fontSize: pdf ? 12 : 15, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
          <div style={{ fontFamily: FONT.bodySemi, fontSize: pdf ? 11.5 : 15, margin: '10px 0 4px', color: onBrand ? '#fff' : C.text }}>{it.title}</div>
          <div style={{ fontSize: pdf ? 10 : 13.5, lineHeight: 1.55, color: onBrand ? 'rgba(255,255,255,.85)' : C.textSecondary }}>{it.text}</div>
        </div>)}</div></>;
      case 'why': case 'badges': return <>{H(b.heading, onBrand)}<div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr 1fr' : `repeat(${Math.min((b.items || []).length, 4)}, minmax(0, 1fr))`, gap: pdf ? 8 : 12 }}>
        {(b.items || []).map((it, i) => <div key={i} style={{ background: onBrand ? 'rgba(255,255,255,.12)' : b.type === 'badges' ? '#fff' : C.sunken, border: b.type === 'badges' && !onBrand ? `1px solid ${C.border}` : 'none', borderRadius: 12, padding: pdf ? 10 : 16, textAlign: b.type === 'badges' ? 'center' : 'left' }}>
          <div style={{ fontSize: pdf ? 16 : 22, color: onBrand ? '#fff' : A }}>{it.icon}</div>
          <div style={{ fontFamily: FONT.bodySemi, fontSize: pdf ? 11 : 14.5, marginTop: 6, color: onBrand ? '#fff' : C.text }}>{it.title}</div>
          <div style={{ fontSize: pdf ? 9.5 : 12.5, lineHeight: 1.5, color: onBrand ? 'rgba(255,255,255,.85)' : C.textSecondary, marginTop: 2 }}>{it.text}</div>
        </div>)}</div></>;
      case 'team': return <>{H(b.heading, onBrand)}<div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr 1fr' : `repeat(${Math.min((b.items || []).length, 4)}, minmax(0, 1fr))`, gap: pdf ? 10 : 16 }}>
        {(b.items || []).map((it, i) => <div key={i} style={{ textAlign: 'center' }}><img src={it.photo} alt="" style={{ width: pdf ? 70 : narrow ? 96 : 120, height: pdf ? 70 : narrow ? 96 : 120, borderRadius: '50%', objectFit: 'cover' }} />
          <div style={{ fontFamily: FONT.bodySemi, fontSize: pdf ? 11 : 15, marginTop: 8, color: onBrand ? '#fff' : C.text }}>{it.name}</div><div style={{ fontSize: pdf ? 9.5 : 12.5, color: onBrand ? 'rgba(255,255,255,.85)' : C.textMuted }}>{it.role}</div></div>)}</div></>;
      case 'testimonials': return <>{H(b.heading, onBrand)}<div style={cols(Math.min((b.items || []).length, 3))}>
        {(b.items || []).map((it, i) => <div key={i} style={{ background: onBrand ? 'rgba(255,255,255,.12)' : '#fff', border: onBrand ? 'none' : `1px solid ${C.border}`, borderRadius: 12, padding: pdf ? 12 : 20 }}>
          <div style={{ color: '#E0A100', fontSize: pdf ? 11 : 14, letterSpacing: 2 }}>{'★★★★★'.slice(0, it.stars || 5)}</div>
          <div style={{ fontFamily: headFont(theme), fontSize: pdf ? 12 : 17, lineHeight: 1.5, margin: '8px 0 10px', color: onBrand ? '#fff' : C.text }}>“{it.quote}”</div>
          <div style={{ fontSize: pdf ? 10 : 13, color: onBrand ? 'rgba(255,255,255,.85)' : C.textSecondary }}>{it.name}, {it.suburb}</div></div>)}</div></>;
      case 'ratings': return <>{H(b.heading, onBrand)}<div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>{BUSINESS.ratings.map((r) => <div key={r.platform} style={{ flex: '1 1 220px', display: 'flex', alignItems: 'center', gap: 12, background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12, padding: pdf ? 10 : 14 }}>
        <span style={{ width: pdf ? 28 : 38, height: pdf ? 28 : 38, borderRadius: 9, background: r.color, color: '#fff', fontFamily: FONT.bodySemi, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: pdf ? 11 : 14 }}>{r.mark}</span>
        <div><div style={{ fontFamily: FONT.bodySemi, fontSize: pdf ? 13 : 18, color: C.text }}>{r.rating} <span style={{ color: '#E0A100', fontSize: pdf ? 11 : 14 }}>★★★★★</span></div><div style={{ fontSize: pdf ? 9.5 : 12.5, color: C.textMuted }}>{r.count} reviews on {r.platform}</div></div></div>)}</div></>;
      case 'colours': return <>{H(b.heading, onBrand)}<div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr 1fr' : `repeat(${JOB_COLOURS.length}, minmax(0, 1fr))`, gap: pdf ? 8 : 12 }}>
        {JOB_COLOURS.map((c, i) => <div key={i} style={{ background: '#fff', border: `1px solid ${C.border}`, borderRadius: 12, overflow: 'hidden' }}><div style={{ height: pdf ? 60 : 96, background: c.hex, borderBottom: `1px solid ${C.border}` }} />
          <div style={{ padding: pdf ? 8 : 12 }}><div style={{ fontFamily: FONT.bodySemi, fontSize: pdf ? 11 : 14, color: C.text }}>{c.name}</div><div style={{ fontSize: pdf ? 9 : 12, color: C.textMuted, marginTop: 2 }}>{c.product}</div><div style={{ fontSize: pdf ? 9 : 12, color: C.textSecondary, marginTop: 4 }}>{c.where}</div></div></div>)}</div>
        <div style={{ fontSize: pdf ? 9 : 12, color: onBrand ? 'rgba(255,255,255,.8)' : C.textMuted, marginTop: 10 }}>From your estimate. Final colours are confirmed with you before we start.</div></>;
      case 'video': return <>{H(b.heading, onBrand)}{pdf
        ? <div style={{ display: 'flex', gap: 14, alignItems: 'center', border: `1px solid ${C.border}`, borderRadius: 12, padding: 12, background: '#fff' }}><img src={qr(b.id)} alt="QR code" style={{ width: 84, height: 84 }} /><div><div style={{ fontFamily: FONT.bodySemi, fontSize: 12 }}>Scan to watch</div><div style={{ fontSize: 10, color: C.textMuted }}>{(b.captions || [])[0]}</div></div></div>
        : <div onClick={(e) => { e.stopPropagation(); setPlaying({ ...playing, [b.id]: !playing[b.id] }); }} style={{ position: 'relative', height: narrow ? 210 : 380, borderRadius: 12, overflow: 'hidden', cursor: 'pointer', background: '#222' }}>
          <img src={LIBRARY[0].src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: playing[b.id] ? 0.25 : 0.85 }} />
          <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#fff', gap: 10 }}>{playing[b.id] ? <><div style={{ fontFamily: FONT.bodySemi, fontSize: 16 }}>The video plays here</div><div style={{ fontSize: 12.5, opacity: 0.8 }}>YouTube or Google Drive · tap to stop</div></> : <div style={{ width: 70, height: 70, borderRadius: 35, background: 'rgba(255,255,255,.92)', color: C.text, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, paddingLeft: 5 }}>▶</div>}</div>
          <span style={{ position: 'absolute', left: 12, bottom: 10, fontSize: 12, color: '#fff', background: 'rgba(0,0,0,.45)', padding: '2px 8px', borderRadius: 6 }}>{(b.captions || [])[0]}</span></div>}</>;
      case 'faq': return <>{H(b.heading, onBrand)}<div style={{ borderTop: `1px solid ${onBrand ? 'rgba(255,255,255,.3)' : C.border}` }}>{(b.items || []).map((it, i) => { const k = `${b.id}-${i}`; const isOpen = pdf || open[k]; return <div key={i} style={{ borderBottom: `1px solid ${onBrand ? 'rgba(255,255,255,.3)' : C.border}` }}>
        <div onClick={(e) => { e.stopPropagation(); if (!pdf) setOpen({ ...open, [k]: !open[k] }); }} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: pdf ? '8px 0' : '14px 0', cursor: pdf ? undefined : 'pointer', fontFamily: FONT.bodySemi, fontSize: pdf ? 11.5 : 15, color: onBrand ? '#fff' : C.text }}><span>{it.q}</span>{!pdf && <span style={{ color: onBrand ? '#fff' : A }}>{isOpen ? '−' : '+'}</span>}</div>
        {isOpen && <div style={{ paddingBottom: pdf ? 8 : 14, fontSize: pdf ? 10.5 : 14, lineHeight: 1.6, color: onBrand ? 'rgba(255,255,255,.88)' : C.textSecondary }}>{it.a}</div>}</div>; })}</div></>;
      case 'note': return <div style={{ borderLeft: `4px solid ${onBrand ? '#fff' : A}`, paddingLeft: pdf ? 14 : 20 }}>{H(b.heading, onBrand, 22)}{P(b.text, onBrand)}<div style={{ marginTop: 14, fontFamily: headFont(theme), fontSize: pdf ? 12 : 16, color: onBrand ? '#fff' : C.text }}>— {BUSINESS.name}</div></div>;
      case 'similar': { const jobs = LIBRARY.filter((p) => p.tags.includes('interior') && !p.tags.includes('process')).slice(0, b.count || 3);
        return <>{H(b.heading, onBrand)}<div style={cols(Math.min(jobs.length, 3))}>{jobs.map((j) => <div key={j.id}>{img(j.src, 200, undefined, j.id)}<div style={{ fontSize: pdf ? 10 : 13, color: onBrand ? '#fff' : C.text, marginTop: 8, fontFamily: FONT.bodySemi }}>{j.job}</div></div>)}</div>
          <div style={{ fontSize: pdf ? 9 : 12, color: onBrand ? 'rgba(255,255,255,.8)' : C.textMuted, marginTop: 10 }}>Picked from our past {CLIENT.job_type} jobs.</div></>; }
      case 'cta': return <div style={{ textAlign: 'center', padding: pdf ? '10px 0' : '18px 0' }}>{H(b.heading, onBrand, 30)}<div style={{ maxWidth: 520, margin: '0 auto' }}>{P(b.text, onBrand)}</div>
        {pdf ? <div style={{ display: 'inline-flex', gap: 14, alignItems: 'center', marginTop: 18, background: '#fff', borderRadius: 12, padding: 12, color: C.text }}><img src={qr('accept')} alt="QR code" style={{ width: 80, height: 80 }} /><div style={{ textAlign: 'left' }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 12 }}>Scan to view and accept online</div><div style={{ fontSize: 10, color: C.textMuted }}>or use the link in your email</div></div></div>
          : <button type="button" onClick={(e) => { e.stopPropagation(); onAccept?.(); }} style={{ marginTop: 22, border: 0, cursor: 'pointer', borderRadius: 10, padding: '14px 26px', fontSize: 15.5, fontFamily: FONT.bodySemi, background: onBrand ? '#fff' : A, color: onBrand ? A : '#fff', boxShadow: '0 2px 10px rgba(0,0,0,.12)' }}>{b.button} ›</button>}</div>;
      default: return null;
    }
  };

  const section = (b: Block) => {
    const bg = b.bg === 'brand' ? A : b.bg === 'tint' ? tint(A, 0.07) : '#fff';
    const isSel = selected === b.id;
    const pad = b.type === 'cover' ? 0 : pdf ? '18px 26px' : narrow ? '28px 18px' : '44px 48px';
    return <div key={b.id} data-block={b.type} onClick={onSelect ? () => onSelect(b.id) : undefined} style={{ background: bg, padding: pad, position: 'relative', cursor: onSelect ? 'pointer' : undefined, outline: isSel ? `2px solid ${A}` : undefined, outlineOffset: -2 }}>
      {onSelect && <span style={{ position: 'absolute', top: 6, right: 8, fontSize: 10.5, color: isSel ? '#fff' : C.textMuted, background: isSel ? A : 'rgba(255,255,255,.85)', borderRadius: 6, padding: '1px 7px', fontFamily: FONT.bodySemi, zIndex: 2, opacity: isSel ? 1 : 0.85 }}>{BLOCK_INFO[b.type].label}</span>}
      {body(b)}
    </div>;
  };

  const visible = blocks.filter((b) => b.type !== 'break');
  if (!pdf) return <div data-testid="pres-web" style={{ fontFamily: FONT.body, color: C.text, background: '#fff', borderRadius: narrow ? 0 : 16, overflow: 'hidden', boxShadow: narrow ? 'none' : '0 2px 30px rgba(0,0,0,.08)' }}>
    {visible.map(section)}
    {zoom && <div onClick={() => setZoom(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.82)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, cursor: 'zoom-out' }}><img src={zoom} alt="" style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: 10 }} /><span style={{ position: 'absolute', top: 14, right: 18, color: '#fff', fontSize: 28 }}>×</span></div>}
  </div>;
  // PDF: the cover alone on page 1, then pages split by "New PDF page" blocks
  const pages: Block[][] = [[]];
  blocks.forEach((b) => { if (b.type === 'cover') { pages[0].push(b); pages.push([]); } else if (b.type === 'break') pages.push([]); else pages[pages.length - 1].push(b); });
  const list = pages.filter((p) => p.length);
  return <div data-testid="pres-pdf" style={{ display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center', fontFamily: FONT.body }}>
    {list.map((pg, i) => <div key={i} style={{ width: '100%', maxWidth: 620, aspectRatio: '210 / 297', minHeight: 0, background: '#fff', boxShadow: '0 2px 14px rgba(0,0,0,.14)', position: 'relative', display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1 }}>{pg.map(section)}</div>
      {pg[0]?.type !== 'cover' && <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8.5, color: C.textMuted, padding: '8px 26px 12px', borderTop: `1px solid ${C.border}` }}><span>{BUSINESS.name} · Presentation for {CLIENT.name}</span><span>Page {i + 1} of {list.length}</span></div>}
    </div>)}
  </div>;
}
