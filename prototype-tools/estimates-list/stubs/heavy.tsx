// Panels that only open on a click, not part of this preview.
export const QuoteSetupPanel = () => null;
export const ChooserDialog = () => null;
export default {};
// components/AdminShell: the page only needs its phone breakpoint (web value, AdminShell.tsx line 17).
export const DESKTOP_BREAKPOINT = 768;
export const AdminShell = ({ children }: any) => children;
// invoices.tsx: the setup panel and the quote picker only open on a click.
export const InvoiceSetupPanel = () => null;
export const QuotePicker = () => null;
