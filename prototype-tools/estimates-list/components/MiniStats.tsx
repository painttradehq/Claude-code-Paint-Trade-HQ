/** Invoices — the three numbers kept, the three framed tiles gone (Josh, 29 Dec: "we still need to have those numbers but i just don't want these 3 framings").
 *  Same props as ListKit's StatTile / phoneRN's PhoneStat, so the page only swaps the tag; each number still filters the list on a tap. */
import React, { useState } from 'react';
import { View, Text, Pressable, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { t } from '../../theme/tokens';

type Tone = 'danger' | 'success' | 'warning';
const toneColour = (tone?: Tone) => (tone === 'danger' ? t.colors.danger : tone === 'success' ? t.colors.success : tone === 'warning' ? t.colors.warning : null);
const web = (o: any) => (Platform.OS === 'web' ? o : {});

export function MiniStatRow({ children, phone, testID }: { children: React.ReactNode; phone?: boolean; testID?: string }) {
  return <View testID={testID} style={phone
    ? { flexDirection: 'row', marginTop: 18, borderTopWidth: 1, borderBottomWidth: 1, borderColor: t.colors.border, paddingVertical: 10 }
    : { flexDirection: 'row', alignItems: 'stretch', marginTop: 8, marginBottom: 26 }}>{children}</View>;
}

export function MiniStat({ view, tone, icon, label, value, sub, active, onPress, phone }: { view: string; tone?: Tone; icon: any; label: string; value: string; sub: string; active: boolean; onPress: () => void; compact?: boolean; wide?: boolean; phone?: boolean }) {
  const [h, setH] = useState(false);
  const tc = toneColour(tone);
  const on = active || h;
  if (phone) return (
    <Pressable onPress={onPress} testID={`stat-${view}`} style={{ flex: 1, minWidth: 0, paddingHorizontal: 8, gap: 2, borderLeftWidth: view === 'outstanding' ? 0 : 1, borderLeftColor: t.colors.border, borderRadius: 8, backgroundColor: active ? t.colors.accentBg : 'transparent', paddingVertical: 4 }}>
      <Text numberOfLines={1} style={{ fontSize: 10.5, letterSpacing: 0.5, textTransform: 'uppercase', fontFamily: t.fonts.bodySemi, color: tc || t.colors.textMuted }}>{label.replace(' · last 30 days', ' · 30 days')}</Text>
      <Text numberOfLines={1} style={{ fontSize: 15, fontFamily: t.fonts.monoMedium, fontWeight: '700', color: tone === 'danger' ? t.colors.danger : t.colors.textPrimary }}>{value}</Text>
    </Pressable>
  );
  return (
    <Pressable onPress={onPress} onHoverIn={() => setH(true)} onHoverOut={() => setH(false)} testID={`stat-${view}`}
      style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, backgroundColor: active ? t.colors.accentBg : h ? t.colors.surfaceSunken : 'transparent', ...web({ cursor: 'pointer' }) }}>
      <Ionicons name={icon} size={16} color={tc || t.colors.textMuted} />
      <View style={{ minWidth: 0, flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
          <Text style={{ fontSize: 11, letterSpacing: 0.55, textTransform: 'uppercase', fontFamily: t.fonts.bodySemi, color: tc || t.colors.textMuted }}>{label}</Text>
          <Text style={{ fontSize: 16, fontFamily: t.fonts.monoMedium, fontWeight: '700', color: tone === 'danger' ? t.colors.danger : t.colors.textPrimary }}>{value}</Text>
        </View>
        <Text numberOfLines={1} style={{ fontSize: 12, color: t.colors.textSecondary, fontFamily: t.fonts.body, marginTop: 1 }}>{sub}</Text>
      </View>
      {on && <Ionicons name="chevron-forward" size={13} color={t.colors.textMuted} />}
    </Pressable>
  );
}
