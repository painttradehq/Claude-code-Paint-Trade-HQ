/** Round 74 part 2 — presentation blocks: the shared shape (mirrors backend/services/presentation_pages.py) and the client-facing renderer. */
import React from 'react';
import { C, FONT } from './estModel';

export type BlockType = 'hero' | 'grid' | 'message' | 'about' | 'reviews' | 'links' | 'break';
export type Block = { id: string; type: BlockType; heading?: string; photo?: string; caption?: string; layout?: '2x2' | '3wide'; photos?: string[]; captions?: string[]; text?: string };
export type Rating = { platform: string; rating: number; count: number; url: string };
export const PLATFORM_INFO: Record<string, { name: string; mark: string; color: string }> = { google: { name: 'Google', mark: 'G', color: '#4285F4' }, hipages: { name: 'hipages', mark: 'hi', color: '#2F6F5E' }, oneflare: { name: 'Oneflare', mark: '1f', color: '#1B75BC' }, serviceseeking: { name: 'ServiceSeeking', mark: 'SS', color: '#E8572A' }, airtasker: { name: 'Airtasker', mark: 'A', color: '#00B2D7' }, facebook: { name: 'Facebook', mark: 'f', color: '#1877F2' }, productreview: { name: 'ProductReview.com.au', mark: 'PR', color: '#D42D2D' }, womo: { name: 'Word of Mouth', mark: 'W', color: '#E0A800' }, truelocal: { name: 'TrueLocal', mark: 'TL', color: '#2E8B57' }, houzz: { name: 'Houzz', mark: 'h', color: '#4DBC15' }, trustpilot: { name: 'Trustpilot', mark: 'T', color: '#00B67A' } };
export const PLATFORMS: Record<string, string> = Object.fromEntries(Object.entries(PLATFORM_INFO).map(([k, v]) => [k, v.name]));
export const MAX_PHOTOS = 8; export const MAX_BLOCKS = 12;
export const GRID_SIZE = { '2x2': 4, '3wide': 3 } as const;
const pad = (xs: any[] | undefined, n: number) => { const a = (xs || []).slice(0, n).map((x) => x ?? ''); while (a.length < n) a.push(''); return a; };
export const newId = () => Math.random().toString(36).slice(2, 10);

export const makeBlock = (type: BlockType, extra: Partial<Block> = {}): Block => {
  const b: Block = { id: newId(), type, ...extra };
  if (type === 'hero') { b.heading = b.heading ?? 'Our work'; b.photo = b.photo || ''; b.caption = b.caption || ''; }
  if (type === 'grid') { b.layout = b.layout || '2x2'; b.heading = b.heading || ''; b.photos = pad(b.photos, GRID_SIZE[b.layout]); b.captions = pad(b.captions, GRID_SIZE[b.layout]); }
  if (type === 'message') { b.heading = b.heading ?? 'A note for you'; b.text = b.text || ''; }
  if (type === 'about') { b.heading = b.heading ?? 'A bit about us'; b.text = b.text || ''; }
  return b;
};

/** Part 1's `pages` (or the Round 25 fields) → blocks, the same way the backend derives them. */
const fromPages = (tpl: any): Block[] => {
  const pg = tpl?.pages && typeof tpl.pages.one === 'object' ? tpl.pages : null;
  let hero = '', title = 'Our work', p1: string[] = [], c1: string[] = [], on = true, headline = 'A bit about us', p2: string[] = [], c2: string[] = [], reviews = true, links = true;
  if (pg) { const one = pg.one || {}, two = pg.two || {}; hero = one.hero_url || ''; title = (one.title || '').trim() || title; p1 = one.photos || []; c1 = one.captions || []; on = two.on !== false; headline = (two.headline || '').trim() || headline; p2 = two.photos || []; c2 = two.captions || []; reviews = two.show_reviews !== false; links = two.show_links !== false; }
  else { let photos: string[] = (tpl?.photos || []).filter(Boolean); hero = tpl?.cover_image_url || ''; if (hero && photos[0] === hero) photos = photos.slice(1); if (!hero && photos.length) { hero = photos[0]; photos = photos.slice(1); } p1 = photos.slice(0, 4); p2 = photos.slice(4, 7); }
  const out = [makeBlock('hero', { heading: title, photo: hero }), makeBlock('grid', { layout: '2x2', photos: p1, captions: c1 })];
  if (on) { out.push(makeBlock('break'), makeBlock('about', { heading: headline, text: tpl?.intro || tpl?.about_us || '' }), makeBlock('grid', { layout: '3wide', photos: p2, captions: c2 })); if (reviews) out.push(makeBlock('reviews')); if (links) out.push(makeBlock('links')); }
  return out;
};

export const ensureBlocks = (tpl: any): Block[] => {
  if (!Array.isArray(tpl?.blocks)) return fromPages(tpl);
  return tpl.blocks.filter((b: any) => b && typeof b === 'object').map((b: any) => makeBlock(b.type, { ...b, id: b.id || newId() }));
};
export const blockPhotos = (b: Block) => (b.type === 'hero' ? (b.photo ? [b.photo] : []) : b.type === 'grid' ? (b.photos || []).filter(Boolean) : []);
export const allPhotos = (blocks: Block[]) => blocks.flatMap(blockPhotos);
export const splitPages = (blocks: Block[]): Block[][] => { const pages: Block[][] = [[]]; blocks.forEach((b) => { if (b.type === 'break') pages.push([]); else pages[pages.length - 1].push(b); }); const out = pages.filter((p) => p.length); return out.length ? out : [[]]; };
export const pageCount = (blocks: Block[]) => 1 + blocks.filter((b) => b.type === 'break').length; // as the prototype: a break is a page, even while empty
export const splitPagesKeepEmpty = (blocks: Block[]): Block[][] => { const pages: Block[][] = [[]]; blocks.forEach((b) => { if (b.type === 'break') pages.push([]); else pages[pages.length - 1].push(b); }); return pages; };
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
export const describeTemplate = (tpl: any) => {
  const blocks = ensureBlocks(tpl); const parts: string[] = [];
  blocks.forEach((b) => { if (b.type === 'hero' && b.photo) parts.push('a hero'); else if (b.type === 'grid') { const n = blockPhotos(b).length; if (n) parts.push(`${WORDS[n]} photo${n === 1 ? '' : 's'}`); } else if (b.type === 'message') parts.push('a note'); else if (b.type === 'about') parts.push('your story'); else if (b.type === 'reviews') parts.push('reviews'); else if (b.type === 'links') parts.push('links'); });
  const head = pageCount(blocks) === 2 ? 'Two pages' : 'One page';
  return parts.length ? `${head}: ${parts.join(', ')}.` : `${head}, nothing on it yet.`;
};
/** The business's rating rows; a business with only the old Google fields shows one Google row. */
export const ratingsOf = (biz: any): Rating[] => {
  if (Array.isArray(biz?.ratings)) return biz.ratings.filter((r: any) => r && PLATFORMS[r.platform]).map((r: any) => ({ platform: r.platform, rating: Number(r.rating) || 0, count: Number(r.count) || 0, url: r.url || '' }));
  if (biz?.google_reviews_url || biz?.google_review_rating || biz?.google_review_count) return [{ platform: 'google', rating: Number(biz.google_review_rating) || 0, count: Number(biz.google_review_count) || 0, url: biz.google_reviews_url || '' }];
  return [];
};
export const stars = (r: number) => '★★★★★'.slice(0, Math.max(0, Math.min(5, Math.round(r)))) + '☆☆☆☆☆'.slice(0, 5 - Math.max(0, Math.min(5, Math.round(r))));

const Cell = ({ url, cap, h, testID }: { url: string; cap?: string; h: number; testID?: string }) => (
  <div data-testid={testID} style={{ height: h, borderRadius: 10, position: 'relative', overflow: 'hidden', background: '#F1EEE8' }}>
    {url ? <img src={url} alt={cap || ''} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : null}
    {url && cap ? <i style={{ position: 'absolute', left: 10, bottom: 8, fontStyle: 'normal', fontSize: 11, color: '#fff', background: 'rgba(0,0,0,.38)', padding: '2px 7px', borderRadius: 6 }}>{cap}</i> : null}
  </div>
);

/** One card per rating platform: mark, "4.9 ★★★★★", "87 reviews on hipages", linked. */
export const RatingCards = ({ ratings, accent: _accent, narrow, testID }: { ratings: Rating[]; accent: string; narrow?: boolean; testID?: string }) => (
  <div data-testid={testID} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14, flexDirection: narrow ? 'column' : 'row' }}>
    {ratings.map((r) => { const info = PLATFORM_INFO[r.platform] || { name: r.platform, mark: r.platform[0].toUpperCase(), color: '#6B6479' }; const inner = <><i style={{ width: 30, height: 30, borderRadius: 8, background: info.color, color: '#fff', fontFamily: FONT.bodySemi, fontStyle: 'normal', fontSize: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{info.mark}</i><div style={{ minWidth: 0 }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 16 }}>{r.rating.toFixed(1)}<span style={{ color: '#E8B923', letterSpacing: 1, fontSize: 12, marginLeft: 4 }}>{'★★★★★'.slice(0, Math.round(r.rating))}</span></div><div style={{ fontSize: 12, color: C.textMuted }}>{r.count ? `${r.count} review${r.count === 1 ? '' : 's'} on ${info.name}` : `Reviews on ${info.name}`}</div></div></>;
      const st: React.CSSProperties = { flex: 1, minWidth: 200, display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', border: `1px solid ${C.border}`, borderRadius: 10, color: 'inherit', textDecoration: 'none' };
      return r.url ? <a key={r.platform} data-testid={`cdoc-rating-${r.platform}`} href={r.url} target="_blank" rel="noreferrer" style={st}>{inner}</a> : <div key={r.platform} data-testid={`cdoc-rating-${r.platform}`} style={st}>{inner}</div>; })}
  </div>
);

/** The pages as the client sees them — at the back of the quote, after the footer. `narrow` = phone: one column, hero 220. */
export const PresentationPages = ({ pres, business, narrow, pageStart = 1, pageTotal, always, own }: { pres: any; business: any; narrow?: boolean; pageStart?: number; pageTotal?: number; always?: boolean; own?: boolean }) => {
  if (!pres) return null;
  const blocks = ensureBlocks(pres);
  if (!always && !blocks.some((b) => blockPhotos(b).length || b.text || b.type === 'reviews' || b.type === 'links')) return null;
  const accent = business?.pdf_accent_color || C.accent;
  const tag: React.CSSProperties = { fontSize: 10.5, letterSpacing: 1, textTransform: 'uppercase', color: C.textMuted };
  const title: React.CSSProperties = { fontFamily: FONT.display, fontWeight: 600, fontSize: 24, margin: '6px 0 14px', letterSpacing: -0.2 };
  const page: React.CSSProperties = { marginTop: 28, paddingTop: 22, borderTop: `1px dashed ${C.border}` };
  const ratings = ratingsOf(business);
  const links = [pres.drive_photos_url && ['📸 Full photo gallery', pres.drive_photos_url], pres.drive_videos_url && ['▶ Walkthrough videos', pres.drive_videos_url], ...((pres.youtube_urls || []).filter(Boolean).slice(0, 3).map((u: string, i: number) => [`▶ Video ${i + 1}`, u]))].filter(Boolean) as [string, string][];
  const pages = splitPages(blocks);
  const render = (b: Block) => {
    switch (b.type) {
      case 'hero': if (!b.photo && !always) return null; return <div key={b.id} data-testid="cdoc-blk-hero">{b.heading ? <div style={title}>{b.heading}</div> : null}<Cell url={b.photo || ''} cap={b.caption} h={narrow ? 220 : 320} testID="cdoc-pres-hero" /></div>;
      case 'grid': if (!blockPhotos(b).length && !always) return null; return <div key={b.id} data-testid="cdoc-blk-grid">{b.heading ? <div style={title}>{b.heading}</div> : null}<div data-testid={b.layout === '3wide' ? 'cdoc-pres-wide' : 'cdoc-pres-grid'} style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : b.layout === '3wide' ? 'repeat(3, 1fr)' : '1fr 1fr', gap: 10, marginTop: 10 }}>{(b.photos || []).map((u, i) => (u || always ? <Cell key={i} url={u} cap={(b.captions || [])[i]} h={b.layout === '3wide' ? 140 : 200} /> : null))}</div></div>;
      case 'message': return <div key={b.id} data-testid="cdoc-blk-message" style={{ marginTop: 14, padding: '14px 18px', borderRadius: '0 10px 10px 0', background: '#F7F5FD', borderLeft: `3px solid ${accent}` }}>{b.heading ? <div style={{ ...title, fontSize: 20, margin: '0 0 8px' }}>{b.heading}</div> : null}<p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: '#3B3548', whiteSpace: 'pre-line', maxWidth: 640 }}>{b.text}</p></div>;
      case 'about': return <div key={b.id} data-testid="cdoc-blk-about">{b.heading ? <div style={title}>{b.heading}</div> : null}{b.text ? <p style={{ fontSize: 14, lineHeight: 1.6, color: C.textSecondary, maxWidth: 640, margin: 0, whiteSpace: 'pre-wrap' }}>{b.text}</p> : null}</div>;
      case 'reviews': return ratings.length ? <RatingCards key={b.id} ratings={ratings} accent={accent} narrow={narrow} testID="cdoc-pres-reviews" /> : null;
      case 'links': return links.length ? <div key={b.id} data-testid="cdoc-pres-links" style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>{links.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noreferrer" style={{ flex: 1, minWidth: 160, border: `1px solid ${C.border}`, borderRadius: 10, padding: '10px 12px', fontSize: 12.5, fontFamily: FONT.bodySemi, color: C.text, textDecoration: 'none' }}>{label}</a>)}</div> : null;
      default: return null;
    }
  };
  return (
    <div id="presentation" data-testid="presentation-pages">
      {pages.map((pg, n) => <div key={n} style={own && n === 0 ? undefined : page} data-testid={`cdoc-pres-page${pageStart + n}`}>
        <div style={tag}>Presentation · page {pageStart + n}{(pageTotal ?? pages.length) > 1 ? ` of ${pageTotal ?? pages.length}` : ''}</div>
        {pg.map(render)}
      </div>)}
    </div>
  );
};
