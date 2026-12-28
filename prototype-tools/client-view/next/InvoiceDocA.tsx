import React from 'react';
// prototype (Josh, 28 Dec: "keep the layout just give more gap to all elements"): today's invoice, same layout, more space throughout
import { C, FONT, GREEN, ul } from '../src/components/invoice/v2/invModel';
import { fmtDate, money } from '../src/utils/format';
const m = money;
const SL: React.CSSProperties = { fontSize: 10.5, letterSpacing: 0.8, textTransform: 'uppercase', color: C.textMuted, fontFamily: FONT.bodySemi, marginBottom: 10 };
const card: React.CSSProperties = { flex: 1, border: `1px solid ${C.border}`, borderRadius: 10, padding: '18px', fontSize: 13, lineHeight: 1.65 };
const mono: React.CSSProperties = { fontFamily: FONT.mono };

// One renderer for the builder Client view, the public page and (structurally) the PDF. `doc` = GET /invoices/{id}/client-rows or GET /public/invoice/{token}.
const CardIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="2.5" y="5" width="19" height="14" rx="2" /><path d="M2.5 10h19" /><path d="M6 15h4" /></svg>;
const BankIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 10l9-6 9 6" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" /><path d="M3 20h18" /></svg>;
type Pay = { onPay?: (method: 'card' | 'payto') => void; paying?: string; payErr?: string };
// Stripe payments — one way to pay; opens Stripe's Checkout with that method alone.
function PayChoice({ k, icon, title, sub, pay }: { k: 'card' | 'payto'; icon: React.ReactNode; title: string; sub: string; pay: Pay }) {
  const [hover, setHover] = React.useState(false);
  return <button type="button" data-testid={`pay-${k}`} disabled={!!pay.paying} onClick={() => pay.onPay?.(k)} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
    style={{ display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', padding: '12px 14px', border: `1.5px solid ${hover && pay.onPay ? GREEN : C.border}`, borderRadius: 10, background: '#fff', cursor: pay.onPay && !pay.paying ? 'pointer' : 'default', minHeight: 60, width: '100%', fontFamily: 'inherit', color: C.text, opacity: pay.paying && pay.paying !== k ? 0.55 : 1 }}>
    <span style={{ width: 34, height: 34, borderRadius: 8, background: '#EEF4F0', color: GREEN, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{icon}</span>
    <span style={{ flex: 1, minWidth: 0 }}><b style={{ display: 'block', fontSize: 14 }}>{pay.paying === k ? 'Opening Stripe…' : title}</b><span style={{ display: 'block', fontSize: 12.5, color: C.textSecondary, marginTop: 1 }}>{sub}</span></span>
    <span style={{ color: C.textMuted, fontSize: 18 }}>›</span>
  </button>;
}

export function InvoiceDoc({ doc, narrow, onPay, paying, payErr }: { doc: any; narrow?: boolean } & Pay) {
  const bp = doc.business_profile || {}; const cov = doc.covers; const st = doc.status; const paid = doc.amount_paid || 0; const bal = doc.balance ?? Math.max(0, (doc.total || 0) - paid);
  const isPaid = st === 'paid' || (doc.total > 0 && bal <= 0); const overdue = st === 'overdue'; const processing = !isPaid && !!doc.payment_processing;
  const dueTxt = doc.due_date ? fmtDate(doc.due_date) : (doc.terms_label || `${doc.terms_days ?? 14} days from sending`);
  const row: React.CSSProperties = { display: 'flex', gap: 16, flexDirection: narrow ? 'column' : 'row' };
  return <div data-testid="invoice-doc" style={{ background: '#fff', color: C.text, fontFamily: FONT.body, padding: narrow ? 20 : 40, borderRadius: 14, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
    {isPaid && <div data-testid="doc-banner-paid" style={{ background: '#E8F5EC', color: GREEN, padding: '10px 14px', borderRadius: 8, fontFamily: FONT.bodySemi, marginBottom: 14 }}>Paid in full on {fmtDate(doc.paid_at)}. Thank you!</div>}
    {!isPaid && overdue && <div data-testid="doc-banner-overdue" style={{ background: C.dangerBg, color: C.danger, padding: '10px 14px', borderRadius: 8, fontFamily: FONT.bodySemi, marginBottom: 14 }}>This invoice was due on {fmtDate(doc.due_date)}. {m(bal)} is outstanding.</div>}
    <div style={{ ...row, justifyContent: 'space-between', borderBottom: `1px solid ${C.border}`, paddingTop: 6, paddingBottom: 28 }}>
      <div>{bp.logo_url && !String(bp.logo_url).endsWith('/pending') && <img data-testid="invoice-doc-logo" src={bp.logo_url} alt="" style={{ maxWidth: 160, maxHeight: 56, display: 'block', marginBottom: 20, objectFit: 'contain' }} />}<div style={{ fontFamily: FONT.display, fontSize: 22 }}>{bp.business_name || doc.business_name}</div><div style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.85, marginTop: 6 }}>{bp.abn ? `ABN ${bp.abn}` : ''}<br />{bp.address}<br />{[bp.phone, bp.email].filter(Boolean).join(' · ')}</div></div>
      <div style={{ textAlign: narrow ? 'left' : 'right' }}><div style={{ fontFamily: FONT.display, fontSize: 30, color: GREEN, letterSpacing: 2 }}>INVOICE</div>
        <div style={{ fontSize: 12, color: C.textMuted, lineHeight: 1.9 }}>Invoice # <b style={mono} data-testid="doc-number">{doc.invoice_number}</b><br />Issued <b style={mono}>{fmtDate(doc.issue_date)}</b><br />Due <b style={mono} data-testid="doc-due">{dueTxt}</b>{cov && <><br />Quote <b style={mono}>{cov.quote_number}</b></>}{doc.reference && <><br />Ref <b style={mono} data-testid="doc-reference">{doc.reference}</b></>}</div></div>
    </div>
    <div style={{ ...row, marginTop: 30 }}>
      <div style={card} data-testid="doc-bill-to"><div style={SL}>Bill to</div><b>{doc.clientName}</b><br />{doc.clientAddress}<br />{doc.clientPhone}<br />{doc.clientEmail}</div>
      {(cov || doc.job_address) && <div style={card} data-testid="doc-job"><div style={SL}>Job</div>{cov?.quote_type ? <><b data-testid="doc-job-type">{cov.quote_type}</b><br /></> : null}{doc.job_address || cov?.quote_address}</div>}
    </div>
    {cov && <div data-testid="doc-covers" style={{ background: C.sunken, borderRadius: 10, padding: '16px 18px', marginTop: 20, fontSize: 13 }}>
      {cov.kind === 'milestone' && <><b>This invoice covers:</b> {cov.label} · {cov.pct}% of quote {cov.quote_number} ({m(cov.quote_total)})</>}
      {cov.kind === 'full' && <><b>This invoice covers:</b> the full quote {cov.quote_number}</>}
      {cov.kind === 'balance' && <><b>This invoice covers:</b> the remaining balance of quote {cov.quote_number}</>}
      {cov.kind === 'custom' && <>This invoice relates to quote {cov.quote_number} · {m(cov.invoiced_before)} invoiced before this</>}
    </div>}
    <div style={{ marginTop: 52 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: `2px solid ${C.text}`, paddingBottom: 6, ...SL, color: C.text }}><span>Charges</span><span style={mono} data-testid="doc-subtotal-head">{m(doc.subtotal)}</span></div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}><thead><tr style={{ ...SL, textAlign: 'left' }}><th style={{ padding: '12px 4px', fontWeight: 600 }}>Description</th><th style={{ textAlign: 'right', padding: '12px 4px', fontWeight: 600 }}>Qty</th><th style={{ textAlign: 'right', padding: '12px 4px', fontWeight: 600 }}>Unit</th><th style={{ textAlign: 'right', padding: '12px 4px', fontWeight: 600 }}>Rate</th><th style={{ textAlign: 'right', padding: '12px 4px', fontWeight: 600 }}>Amount</th></tr></thead>
        <tbody>{(doc.rows || []).map((r: any) => <tr key={r.id} data-testid={`doc-row-${r.id}`} style={{ borderBottom: `1px solid ${C.border}` }}><td style={{ padding: '15px 4px' }}><b>{r.name}</b>{r.detail && <div style={{ fontSize: 12, color: C.textMuted }}>{r.detail}</div>}{r.scope && <div data-testid={`doc-row-scope-${r.id}`} style={{ fontSize: 12, color: C.textMuted, whiteSpace: 'pre-line', marginTop: 2 }}>{r.scope}</div>}</td><td style={{ ...mono, textAlign: 'right', padding: '15px 4px' }}>{r.qty}</td><td style={{ textAlign: 'right', padding: '15px 4px', color: C.textMuted }}>{ul(r.unit)}</td><td style={{ ...mono, textAlign: 'right', padding: '15px 4px' }}>{m(r.rate)}</td><td style={{ ...mono, textAlign: 'right', padding: '15px 4px' }}>{m(r.total)}</td></tr>)}</tbody></table>
    </div>
    {doc.note_client && <div data-testid="doc-message" style={{ margin: '24px 0', padding: '10px 14px', borderLeft: `3px solid ${C.border}`, fontSize: 13, whiteSpace: 'pre-wrap' }}>{doc.note_client}</div>}
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 30 }}><div style={{ width: narrow ? '100%' : '55%' }} data-testid="doc-totals">
      {[[doc.gst_inclusive && doc.tax?.enabled !== false ? `Subtotal incl. ${doc.tax?.label || 'GST'}` : 'Subtotal', m(doc.subtotal)], ...(doc.discount?.enabled && doc.discount_amount > 0 ? [[`Discount${doc.discount.reason ? ` · ${doc.discount.reason}` : ''}${doc.discount.type !== 'flat' ? ` (${doc.discount.value}%)` : ''}`, `−${m(doc.discount_amount)}`, 'doc-discount']] : []), ...(doc.tax?.enabled !== false && !doc.gst_inclusive ? [[`${doc.tax?.label || 'GST'} (${Number(doc.tax?.rate ?? 10)}%)`, m(doc.tax_amount)]] : [])].map(([k, v, tid]) => <div key={k as string} data-testid={tid as string} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '8px 4px', borderBottom: `1px solid ${C.border}` }}><span>{k}</span><span style={mono}>{v}</span></div>)}
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, padding: '10px 4px', fontFamily: FONT.bodySemi, borderBottom: `2px solid ${C.text}` }}><span>Total</span><span style={mono}>{m(doc.total)}</span></div>
      {doc.gst_inclusive && doc.tax?.enabled !== false && <div data-testid="doc-gst-incl" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, padding: '3px 4px', color: C.textMuted }}><span>Includes {doc.tax?.label || 'GST'} {Number(doc.tax?.rate ?? 10)}%</span><span style={mono}>{m(doc.tax_amount)}</span></div>}
      {paid > 0 && <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '8px 4px', color: GREEN }}><span>Paid</span><span style={mono}>−{m(paid)}</span></div>}
      {processing ? <><div data-testid="doc-balance-processing" style={{ display: 'flex', justifyContent: 'space-between', background: '#FBF3E4', borderRadius: 8, padding: '14px 16px', marginTop: 14, color: '#B7791F', fontFamily: FONT.bodySemi, fontSize: 15 }}><span>Payment processing</span><span style={mono}>{m(bal)}</span></div>
        <div data-testid="doc-processing-note" style={{ fontSize: 12, color: C.textSecondary, marginTop: 6, lineHeight: 1.5 }}>Your bank is confirming your PayTo payment. This page shows Paid as soon as it is confirmed. Nothing more to do.</div></>
        : <div data-testid="doc-balance-box" style={{ display: 'flex', justifyContent: 'space-between', background: '#EEF4F0', borderRadius: 8, padding: '14px 16px', marginTop: 14, color: GREEN, fontFamily: FONT.bodySemi, fontSize: 15 }}><span>{isPaid ? 'Paid in full' : 'Balance due'}</span><span style={mono}>{isPaid ? '' : m(bal)}</span></div>}
    </div></div>
    {doc.credits?.length > 0 && <div style={{ marginTop: 44 }} data-testid="doc-credits"><div style={SL}>Credits applied</div>{doc.credits.map((c: any) => <div key={c.credit_note_id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 4px', borderBottom: `1px solid ${C.border}` }}><span>{c.number}</span><span style={{ color: C.textMuted }}>{c.reason}</span><span style={mono}>−{m(c.amount)}</span></div>)}</div>}
    {doc.payments?.length > 0 && <div style={{ marginTop: 44 }} data-testid="doc-payments"><div style={SL}>Payments received</div>{doc.payments.map((p: any) => <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '6px 4px', borderBottom: `1px solid ${C.border}` }}><span>{fmtDate(p.date)}</span><span style={{ color: C.textMuted }}>{String(p.method || '').replace(/_/g, ' ').replace(/^\w/, (c: string) => c.toUpperCase())}{p.notes ? ` · ${p.notes}` : ''}</span><span style={mono}>{m(p.amount)}</span></div>)}</div>}
    {!isPaid && !processing && <div style={{ marginTop: 44 }} data-testid="doc-how-to-pay" id="how-to-pay"><div style={SL}>How to pay</div>
      {doc.pay_online ? <div data-testid="doc-pay-online" style={{ ...card, padding: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}><b style={{ fontSize: 14 }}>Pay online</b><span style={{ ...mono, fontSize: 15 }} data-testid="doc-pay-balance">{m(bal)}</span></div>
        <div style={{ display: 'grid', gridTemplateColumns: narrow ? '1fr' : '1fr 1fr', gap: 12, marginTop: 14 }}>
          <PayChoice k="card" icon={<CardIcon />} title="Card" sub="Debit or credit card, Apple Pay or Google Pay" pay={{ onPay, paying, payErr }} />
          <PayChoice k="payto" icon={<BankIcon />} title="Bank (PayTo)" sub="Approve it in your banking app" pay={{ onPay, paying, payErr }} />
        </div>
        {!!payErr && <div data-testid="pay-error" role="alert" style={{ fontSize: 12.5, color: C.danger, marginTop: 10, lineHeight: 1.5 }}>{payErr}</div>}
        <div style={{ fontSize: 12, color: C.textMuted, marginTop: 10, lineHeight: 1.5 }}>The money goes to {bp.business_name || doc.business_name} through Stripe, with the invoice number as the reference. This invoice shows Paid as soon as your payment goes through.</div>
      </div> : <div style={card} data-testid="doc-bank"><b>Bank transfer</b>{doc.bank_details?.acc_no || doc.bank_details?.bsb ? <div style={{ fontSize: 12.5, display: 'grid', gridTemplateColumns: '100px 1fr', rowGap: 2, marginTop: 4 }}><span style={{ color: C.textMuted }}>Account name</span><span>{doc.bank_details.account_name}</span><span style={{ color: C.textMuted }}>BSB</span><span style={mono}>{doc.bank_details.bsb}</span><span style={{ color: C.textMuted }}>Account no.</span><span style={mono}>{doc.bank_details.acc_no}</span><span style={{ color: C.textMuted }}>Reference</span><b style={mono} data-testid="doc-bank-reference">{doc.invoice_number}</b></div> : <div style={{ fontSize: 12.5, marginTop: 4 }}><span style={{ color: C.textMuted }}>Reference </span><b style={mono} data-testid="doc-bank-reference">{doc.invoice_number}</b><div style={{ fontSize: 12, color: C.textMuted, marginTop: 4 }}>Bank details available on request.</div></div>}<div style={{ fontSize: 12, color: C.textMuted, marginTop: 4 }}>Please use the invoice number as the reference so we can match it.</div></div>}
    </div>}
    <div style={{ marginTop: 44 }} data-testid="doc-terms"><div style={SL}>Payment terms</div><div style={{ fontSize: 12.5, color: C.textMuted }}>Payable within {doc.terms_days ?? 14} days of the issue date. {doc.terms_text}</div></div>
    <div style={{ textAlign: 'center', marginTop: 52, borderTop: `1px solid ${C.border}`, paddingTop: 24 }}><div style={{ fontFamily: FONT.display, fontSize: 16 }}>{doc.footer_text || 'Thank you for your business.'}</div><div style={{ fontSize: 12, color: C.textMuted }}>Questions? Call {bp.phone} or email {bp.email}.</div></div>
  </div>;
}
