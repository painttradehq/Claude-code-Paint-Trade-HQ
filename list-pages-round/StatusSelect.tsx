/** Phone only — the status tabs as one dropdown beside Needs attention (Josh, 29 Dec: "on the phone it should be a drop down to choose instead of the line").
 *  The list uses the app's own Mark-as list look (ListKit `k.markas` / `k.markItem`). */
import React, { useState } from 'react';
import { View, Text, Pressable, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { t } from '../../theme/tokens';
import { k } from './ListKit';

export function StatusSelect({ options, value, onPick, placeholder = 'All statuses', testID = 'status-select' }: { options: { k: string; l: string; n: number }[]; value: string; onPick: (k: string) => void; placeholder?: string; testID?: string }) {
  const [open, setOpen] = useState(false);
  const cur = options.find((o) => o.k === value);
  return (
    <View style={{ flex: 1, minWidth: 0, zIndex: 20 }}>
      <Pressable onPress={() => setOpen((o) => !o)} testID={testID} accessibilityRole="button" accessibilityLabel="Status"
        style={{ height: 40, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: open ? t.colors.accent : t.colors.border, backgroundColor: t.colors.surface }}>
        <Text style={{ flex: 1, fontSize: 14, fontFamily: t.fonts.bodySemi, color: cur ? t.colors.textPrimary : t.colors.textSecondary }} numberOfLines={1}>{cur ? cur.l : placeholder}</Text>
        {cur && <Text style={k.tabN}>{cur.n}</Text>}
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={t.colors.textSecondary} />
      </Pressable>
      {open && <View style={[k.markas, { top: 46, bottom: 'auto' as any, left: 0, right: 0, minWidth: 0 }]} testID={`${testID}-list`}>
        {options.map((o) => { const on = value === o.k; return (
          <TouchableOpacity key={o.k} onPress={() => { setOpen(false); onPick(o.k); }} style={[k.markItem, { minHeight: 44 }, on && { backgroundColor: t.colors.accentBg }]} testID={`${testID}-${o.k}`}>
            <Text style={[k.markText, { flex: 1 }, on && { color: t.colors.accent, fontFamily: t.fonts.bodySemi }]}>{o.l}</Text><Text style={k.tabN}>{o.n}</Text>
          </TouchableOpacity>
        ); })}
      </View>}
    </View>
  );
}
