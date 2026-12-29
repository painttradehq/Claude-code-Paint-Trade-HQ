// Ionicons from the same icon font the app uses (Ionicons 7, via react-native-vector-icons' copy), drawn as text.
import React from 'react';
import { Text } from 'react-native';
import map from 'react-native-vector-icons/glyphmaps/Ionicons.json';
export const Ionicons = ({ name, size = 16, color = '#000', style }: any) => {
  const cp = (map as any)[name];
  return <Text selectable={false} style={[{ fontFamily: 'Ionicons', fontSize: size, color, lineHeight: size, fontWeight: 'normal', fontStyle: 'normal' }, style]}>{cp ? String.fromCodePoint(cp) : '?'}</Text>;
};
export default { Ionicons };
