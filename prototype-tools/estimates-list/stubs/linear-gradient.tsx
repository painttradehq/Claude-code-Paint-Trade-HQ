import React from 'react';
import { View } from 'react-native';
export const LinearGradient = ({ colors = [], style, children }: any) => <View style={[{ backgroundColor: colors[0] }, style]}>{children}</View>;
export default { LinearGradient };
