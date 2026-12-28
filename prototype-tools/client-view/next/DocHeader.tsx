// Proposed header for the client view of the quote and the invoice (prototype, not in the app yet).
// One header for both documents. Everything in it comes from the business's own setup (logo, name, ABN, address,
// phone, email) and the document itself, so it works for every business. Nothing is hidden: today's details are all
// still here, just arranged in three tidy rows instead of two crowded columns.
//   Row 1: logo on the left; the document type and its number on the right.
//   Row 2: business name, then ABN · address · phone · email on one quiet line.
//   Row 3: the dates (and quote / reference on the invoice) side by side, each with a small label.
import React from 'react';
import { C, FONT } from '../src/components/calendar/categories';

const label: React.CSSProperties = { fontSize: 10.5, letterSpacing: 1, textTransform: 'uppercase', color: C.textMuted, fontFamily: FONT.bodySemi };

export function DocHeader({ business, title, number, accent, meta, testid }: {
  business: any; title: string; number?: string; accent: string; meta: [string, React.ReactNode][]; testid?: string;
}) {
  const logo = business.logo_url && !String(business.logo_url).endsWith('/pending') ? business.logo_url : '';
  const name = business.business_name || business.name || 'Your painter';
  const abn = business.abn ? (/abn/i.test(business.abn) ? business.abn : `ABN ${business.abn}`) : '';
  const details = [abn, business.address, business.phone, business.email].filter(Boolean);
  const nameBlock = <div style={{ fontFamily: FONT.display, fontSize: 24, lineHeight: '30px', overflowWrap: 'anywhere' }}>{name}</div>;
  return (
    <div data-testid="doc-header" style={{ borderBottom: `1px solid ${C.border}`, paddingTop: 6, paddingBottom: 28 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
        <div style={{ minWidth: 0 }}>{logo ? <img data-testid={testid} src={logo} alt="" style={{ maxWidth: 170, maxHeight: 60, display: 'block', objectFit: 'contain' }} /> : nameBlock}</div>
        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div data-testid="doc-title" style={{ fontFamily: FONT.bodySemi, fontSize: 11.5, letterSpacing: 1.6, textTransform: 'uppercase', color: accent }}>{title}</div>
          {number && <div data-testid="doc-number" style={{ fontFamily: FONT.display, fontSize: 24, lineHeight: '30px', marginTop: 2 }}>{number}</div>}
        </div>
      </div>
      {logo && <div style={{ marginTop: 28 }}>{nameBlock}</div>}
      {/* Each detail stays whole; when the line wraps (phone), the dot that would start the new line is clipped off by overflow: hidden. */}
      {details.length > 0 && <div style={{ overflow: 'hidden', marginTop: 8 }}><div style={{ display: 'flex', flexWrap: 'wrap', marginLeft: -15, fontSize: 12.5, color: C.textSecondary, lineHeight: '22px' }}>
        {details.map((d, i) => <span key={i} style={{ position: 'relative', paddingLeft: 15, maxWidth: '100%' }}><span aria-hidden style={{ position: 'absolute', left: 5, color: C.textMuted }}>·</span>{d}</span>)}
      </div></div>}
      {meta.length > 0 && <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 40px', marginTop: 28 }}>
        {meta.map(([k, v]) => <div key={k}><div style={label}>{k}</div><div style={{ fontFamily: FONT.bodySemi, fontSize: 14, marginTop: 4 }}>{v}</div></div>)}
      </div>}
    </div>
  );
}
