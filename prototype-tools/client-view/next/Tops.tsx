// Two proposed versions of the top of the client view, from the header down to "What we will do" (prototype, 28 Dec).
// Everything comes from each business's own setup (logo, name, ABN, address, phone, email, about-us, stats, and the
// colour it picked in Settings for its PDF — `pdf_accent_color`, which the online view doesn't use today) and from the
// quote itself, so both work for every business. Nothing is dropped; the same details are arranged differently.
//
//   A · Letterhead — white and quiet. Header (logo · QUOTE and number · name · details · dates), then one panel with
//       "Prepared for" and "Job" side by side in the same style, then About us with the stats in one row.
//   B · Brand band — the business's colour across the top with the logo, name, details, QUOTE and number on it,
//       then About us with the stats as big numbers, then one card: Prepared for · Job · Dates.
import React from 'react';
import { C, FONT } from '../src/components/calendar/categories';
import { fmtStart } from '../src/components/estimate/v2/estModel';
import { fmtDate } from '../src/utils/format';
import { DocHeader } from './DocHeader';

export const accentOf = (b: any) => (b?.pdf_accent_color && /^#[0-9a-f]{6}$/i.test(b.pdf_accent_color) ? b.pdf_accent_color : C.accent);
const label: React.CSSProperties = { fontSize: 10.5, letterSpacing: 1, textTransform: 'uppercase', color: C.textMuted, fontFamily: FONT.bodySemi };
const norm = (s: any) => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const logoOf = (b: any) => (b.logo_url && !String(b.logo_url).endsWith('/pending') ? b.logo_url : '');
const nameOf = (b: any) => b.business_name || b.name || 'Your painter';
const detailsOf = (b: any) => [b.abn ? (/abn/i.test(b.abn) ? b.abn : `ABN ${b.abn}`) : '', b.address, b.phone, b.email].filter(Boolean) as string[];

// One line of details; each stays whole and the dot that would start a wrapped line is clipped off.
const Details = ({ items, color, dot, size = 12.5 }: { items: string[]; color: string; dot: string; size?: number }) => items.length ? (
  <div style={{ overflow: 'hidden', marginTop: 8 }}><div style={{ display: 'flex', flexWrap: 'wrap', marginLeft: -15, fontSize: size, color, lineHeight: '22px' }}>
    {items.map((d, i) => <span key={i} style={{ position: 'relative', paddingLeft: 15, maxWidth: '100%' }}><span aria-hidden style={{ position: 'absolute', left: 5, color: dot }}>·</span>{d}</span>)}
  </div></div>) : null;

type QuoteFacts = { est: any; business: any; showAbout: boolean; created: Date; until: Date; site: string };
const quoteMeta = (est: any, created: Date, until: Date): [string, string][] => [['Date issued', fmtDate(created)], ...((est?.revision > 1 ? [['Revised', fmtDate(est.revised_at)]] : []) as [string, string][]), ['Valid until', fmtDate(until)]];
const quoteTitle = (est: any) => (est?.revision > 1 ? 'Revised quote' : 'Quote');
const stats = (b: any) => ((b.about_us_stats || b.stats || []) as any[]).slice(0, 4);
const blurb = (b: any) => b.about_us_blurb || b.about_us || '';

// The client's details and the job's, as lines of text (shared by A and B).
const ClientLines = ({ est }: { est: any }) => <>
  <div style={{ fontFamily: FONT.bodySemi, fontSize: 15, marginTop: 6 }}>{est.clientName || '—'}</div>
  <div style={{ fontSize: 13, color: C.textSecondary, lineHeight: '19px', marginTop: 2 }}>{est.clientAddress && <div>{est.clientAddress}</div>}{est.clientPhone && <div>{est.clientPhone}</div>}{est.clientEmail && <div style={{ overflowWrap: 'anywhere' }}>{est.clientEmail}</div>}</div>
</>;
const JobLines = ({ est, site }: { est: any; site: string }) => {
  const same = site && norm(site) === norm(est.clientAddress);
  const rows: [string, string][] = [['Site', same ? 'Same as the client\'s address' : site], ['Est. duration', est.est_duration], ['Start', fmtStart(est.start_date)]].filter(([, v]) => v) as [string, string][];
  return <div style={{ marginTop: 6 }}>{rows.map(([k, v]) => <div key={k} style={{ display: 'flex', gap: 10, fontSize: 13, padding: '2px 0' }}><span style={{ width: 92, color: C.textMuted, flexShrink: 0 }}>{k}</span><span style={{ color: k === 'Site' && same ? C.textSecondary : C.text }}>{v}</span></div>)}</div>;
};
const hasJob = (est: any, site: string) => !!(site || est.est_duration || fmtStart(est.start_date));

// ───────────────────────────── A · Letterhead
export function TopA({ est, business, showAbout, created, until, site }: QuoteFacts) {
  const accent = accentOf(business); const st = stats(business); const job = hasJob(est, site);
  return <>
    <DocHeader business={business} testid="client-doc-logo" title={quoteTitle(est)} number={est.estimate_number} accent={accent} meta={quoteMeta(est, created, until)} />
    {/* One panel, two columns in the same style; the 1px gap on a border-coloured background draws the divider, side by side or stacked. */}
    <div data-testid="doc-parties" style={{ display: 'grid', gridTemplateColumns: job ? 'repeat(auto-fit, minmax(220px, 1fr))' : '1fr', gap: 1, background: C.border, border: `1px solid ${C.border}`, borderRadius: 10, overflow: 'hidden', marginTop: 30 }}>
      <div style={{ background: '#fff', padding: '14px 16px' }}><div style={label}>Prepared for</div><ClientLines est={est} /></div>
      {job && <div data-testid="doc-job-details" style={{ background: '#fff', padding: '14px 16px' }}><div style={label}>Job</div><JobLines est={est} site={site} /></div>}
    </div>
    {showAbout && blurb(business) && <div data-testid="doc-about" style={{ marginTop: 22 }}>
      <div style={label}>About us</div>
      <div style={{ fontSize: 13.5, lineHeight: '21px', marginTop: 6, maxWidth: 640 }}>{blurb(business)}</div>
      {/* One row of stats; each has a line on its left, and the line that would start a row is clipped off. The last one stretches, so no empty box. */}
      {st.length > 0 && <div style={{ overflow: 'hidden', borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, marginTop: 14 }}><div style={{ display: 'flex', flexWrap: 'wrap', marginLeft: -15 }}>
        {st.map((s: any, i: number) => <div key={i} style={{ flex: '1 1 130px', borderLeft: `1px solid ${C.border}`, padding: '10px 0 10px 14px' }}><div style={{ fontFamily: FONT.bodySemi, fontSize: 15, color: accent }}>{s.value}</div><div style={{ fontSize: 11.5, color: C.textMuted }}>{s.label}</div></div>)}
      </div></div>}
    </div>}
  </>;
}

// ───────────────────────────── B · Brand band (the band is shared with the invoice)
const PAD = 'clamp(18px, 4vw, 48px)'; // ClientDoc's own padding; the band reaches the card's edges
export function BandHeader({ business, title, number, accent, bleed = PAD, radius = 12, testid }: { business: any; title: string; number?: string; accent: string; bleed?: string; radius?: number; testid?: string }) {
  const logo = logoOf(business);
  return <div data-testid="doc-header" style={{ background: accent, color: '#fff', margin: `calc(-1 * ${bleed}) calc(-1 * ${bleed}) 0`, padding: `calc(${bleed} + 6px) ${bleed} 34px`, borderRadius: `${radius}px ${radius}px 0 0` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
      {logo ? <div style={{ background: '#fff', borderRadius: 10, padding: 8, display: 'inline-block' }}><img data-testid={testid} src={logo} alt="" style={{ maxWidth: 150, maxHeight: 50, display: 'block', objectFit: 'contain' }} /></div> : <span />}
      <div style={{ textAlign: 'right', flexShrink: 0 }}>
        <div data-testid="doc-title" style={{ fontFamily: FONT.bodySemi, fontSize: 11.5, letterSpacing: 1.6, textTransform: 'uppercase', color: 'rgba(255,255,255,0.72)' }}>{title}</div>
        {number && <div data-testid="doc-number" style={{ fontFamily: FONT.display, fontSize: 26, lineHeight: '32px', marginTop: 2 }}>{number}</div>}
      </div>
    </div>
    <div style={{ fontFamily: FONT.display, fontSize: 24, lineHeight: '30px', marginTop: logo ? 28 : 0, overflowWrap: 'anywhere' }}>{nameOf(business)}</div>
    <Details items={detailsOf(business)} color="rgba(255,255,255,0.82)" dot="rgba(255,255,255,0.5)" />
  </div>;
}

export function TopB({ est, business, showAbout, created, until, site }: QuoteFacts) {
  const accent = accentOf(business); const st = stats(business); const job = hasJob(est, site);
  const tint = `${accent}12`; // the business colour at ~7%, for the about-us panel
  return <>
    <BandHeader business={business} title={quoteTitle(est)} number={est.estimate_number} accent={accent} testid="client-doc-logo" />
    {showAbout && blurb(business) && <div data-testid="doc-about" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18, alignItems: 'center', background: tint, borderRadius: 12, padding: '16px 18px', marginTop: 30 }}>
      <div><div style={label}>About us</div><div style={{ fontSize: 13.5, lineHeight: '21px', marginTop: 6 }}>{blurb(business)}</div></div>
      {st.length > 0 && <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(92px, 1fr))', gap: 10 }}>
        {st.map((s: any, i: number) => <div key={i}><div style={{ fontFamily: FONT.display, fontSize: 24, lineHeight: '30px', color: accent, whiteSpace: 'nowrap' }}>{s.value}</div><div style={{ fontSize: 11.5, color: C.textSecondary, lineHeight: '15px' }}>{s.label}</div></div>)}
      </div>}
    </div>}
    <div data-testid="doc-parties" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 1, background: C.border, border: `1px solid ${C.border}`, borderRadius: 12, overflow: 'hidden', marginTop: 18 }}>
      <div style={{ background: '#fff', padding: '14px 16px' }}><div style={label}>Prepared for</div><ClientLines est={est} /></div>
      {job && <div data-testid="doc-job-details" style={{ background: '#fff', padding: '14px 16px' }}><div style={label}>Job</div><JobLines est={est} site={site} /></div>}
      <div style={{ background: '#fff', padding: '14px 16px' }}>{quoteMeta(est, created, until).map(([k, v], i) => <div key={k} style={{ marginTop: i ? 10 : 0 }}><div style={label}>{k}</div><div style={{ fontFamily: FONT.bodySemi, fontSize: k === 'Valid until' ? 16 : 14, color: k === 'Valid until' ? accent : C.text, marginTop: 3 }}>{v}</div></div>)}</div>
    </div>
  </>;
}

// The invoice's dates and references under the band (B), in the same labelled style as A's header.
export const MetaRow = ({ items }: { items: [string, React.ReactNode][] }) => <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 40px', padding: '24px 0 26px', borderBottom: `1px solid ${C.border}` }}>
  {items.map(([k, v]) => <div key={k}><div style={label}>{k}</div><div style={{ fontFamily: FONT.bodySemi, fontSize: 14, marginTop: 2 }}>{v}</div></div>)}
</div>;
