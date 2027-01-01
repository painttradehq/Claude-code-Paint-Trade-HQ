// Check of the receipts round's final ExpensesCard (copied into the extracted source), against a pretend server kept in memory.
import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { View } from 'react-native';
import { ExpensesCard } from '@pthq/components/project/detail/ExpensesCard';

import { t } from '@pthq/theme/tokens';

const db: any = { exps: [{ id: 'e1', label: 'Sundries — tape, filler', amount: 86.4, category: 'materials', date: '2027-01-04' }], att: [{ id: 'a1', name: 'Bunnings 4 Jan.jpg', size: 1245000, kind: 'img', expense_id: 'e1' }] };
let n = 1; const log: string[] = []; (globalThis as any).__log = log;
(globalThis as any).__get = (u: string) => { if (u === '/attachments') return { items: db.att, storage: { provider: 'Google Drive', folder: 'Paint Trade HQ / Project-Portfolios / EST-0083 Jo Rossi Interior / Receipts' } }; if (/^\/attachments\/[^/]+\/open$/.test(u)) return { url: 'about:blank' }; return undefined; };
(globalThis as any).__post = (u: string, body: any) => {
  log.push('POST ' + u);
  if (u === '/projects/p1/expenses') { const e = { id: 'e' + (++n), ...body }; db.exps.push(e); return { expense: e }; }
  if (u === '/attachments') { const f = body.get('file'); if (body.get('project_id') !== 'p1' || !body.get('expense_id')) return Promise.reject({ response: { data: { detail: 'bad form' } } }); db.att.push({ id: 'a' + (++n), name: f.name, size: f.size, kind: /pdf/.test(f.type) ? 'pdf' : 'img', expense_id: body.get('expense_id') }); return { ok: true }; }
  return undefined;
};
(globalThis as any).__delete = (u: string) => { log.push('DELETE ' + u); const m = /\/expenses\/(.+)$/.exec(u); if (m) { db.exps = db.exps.filter((e: any) => e.id !== m[1]); db.att = db.att.filter((a: any) => a.expense_id !== m[1]); } const a = /^\/attachments\/(.+)$/.exec(u); if (a) db.att = db.att.filter((x: any) => x.id !== a[1]); return { ok: true }; };
(window as any).confirm = () => true;
function App() {
  const [exps, setExps] = useState<any[]>(db.exps.slice()); const [toast, setToast] = useState('');
  const total = exps.reduce((a, e) => a + Number(e.amount), 0);
  return <View style={{ padding: 24, backgroundColor: t.colors.bg, minHeight: '100%' as any }}><ExpensesCard projectId="p1" expenses={exps} total={total} onChanged={async () => setExps(db.exps.slice())} say={setToast} /><div data-testid="toast">{toast}</div></View>;
}
createRoot(document.getElementById('app')!).render(<App />);
