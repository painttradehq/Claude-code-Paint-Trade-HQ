/**
 * Calendar Round-5 LIGHT design tokens + the six native event categories.
 *
 * Native categories (user-assignable in Phase 2). Chips (Month view + all-day
 * row) use a TINTED background + SOLID text. Timed Week/Day blocks use a SOLID
 * fill + WHITE text.
 *
 * Google is NOT a native category — it is a read-only *synced overlay layer*
 * with its own show/hide toggle. It is styled to read as "external / synced"
 * (neutral grey-blue, outlined/hollow, small Google glyph) so it never clashes
 * with the blue Meetings category.
 */

export const C = {
  bg: '#FAF9F6',
  surface: '#FFFFFF',
  sunken: '#F4F2EE',
  border: '#E7E3DA',
  borderStrong: '#D8D3C7',
  text: '#1E1C1A',
  textSecondary: '#6B675F',
  textMuted: '#9B968A',
  accent: '#4B3E86',
  accentHover: '#5C4C9E',
  accentBg: '#F1EEFA',
  accentInk: '#34295E',
  danger: '#C6382E',
  dangerBg: '#FBEAEA',
};

export const FONT = {
  display: 'Fraunces_600SemiBold, Georgia, serif',
  body: 'Inter_400Regular, -apple-system, sans-serif',
  bodyMed: 'Inter_500Medium, -apple-system, sans-serif',
  bodySemi: 'Inter_600SemiBold, -apple-system, sans-serif',
  mono: 'IBMPlexMono_500Medium, SFMono-Regular, monospace',
};

export type CatKey = 'meetings' | 'project' | 'reminder' | 'billing' | 'birthday' | 'documents';

export const CAT_ORDER: CatKey[] = ['meetings', 'project', 'reminder', 'billing', 'birthday', 'documents'];

export const CAT_META: Record<CatKey, { label: string; fg: string; bg: string; icon: string }> = {
  meetings:  { label: 'Meetings',  fg: '#3E86C7', bg: '#E9F1FA', icon: 'people' },
  project:   { label: 'Projects',  fg: '#2E9E5B', bg: '#E7F5EC', icon: 'briefcase' },
  reminder:  { label: 'Reminders', fg: '#7E6FC0', bg: '#F1EDFA', icon: 'alarm' },
  billing:   { label: 'Billing',   fg: '#D9564C', bg: '#FBEAEA', icon: 'card' },
  birthday:  { label: 'Birthdays', fg: '#C4699A', bg: '#FAE9F1', icon: 'gift' },
  documents: { label: 'Documents', fg: '#B23A31', bg: '#F6E6E4', icon: 'document-text' },
};

// Google synced overlay layer — deliberately distinct from Meetings.
export const GOOGLE_META = { label: 'Google', fg: '#5F6B7A', bg: '#EEF1F5', icon: 'logo-google' };

/** Map a feed entry `kind` to a category key, or 'google' for synced events. */
export function catOf(kind: string): CatKey | 'google' | 'outlook' {
  if (kind === 'event') return 'meetings';
  if (kind === 'gcal') return 'google';
  if (kind === 'outlook') return 'outlook'; // Round 54 (A23) — styled like google
  return kind as CatKey;
}

/**
 * Visual/filter category for an entry. A manually-created event (kind='event')
 * uses its assigned `category` when set (so it renders in that category's colour
 * and matches that filter); otherwise falls back to the kind mapping.
 */
export function catOfEntry(e: { kind: string; category?: string | null }): CatKey | 'google' | 'outlook' {
  if (e.kind === 'event' && e.category && (e.category in CAT_META)) return e.category as CatKey;
  return catOf(e.kind);
}

/** Native categories are editable in-app; only 'event' (Meetings) actually is today. */
export function isNativeEditable(kind: string): boolean {
  return kind === 'event';
}
