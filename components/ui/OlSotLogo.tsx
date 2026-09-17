import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Rect, Circle } from 'react-native-svg';

import { FontSize, FontWeight, Spacing } from '../../constants/theme';

const GREEN = '#16A34A';
const DARK = '#1A1A1A';

interface Props {
  size?: number;
  showText?: boolean;
  textColor?: string;
  style?: any;
}

/**
 * Ol-Sot logo — yashil squircle ichida oq telefon ikonkasi,
 * yonida "Ol-Sot" matni (ixtiyoriy).
 */
export const OlSotLogo: React.FC<Props> = ({
  size = 120,
  showText = true,
  textColor = DARK,
  style,
}) => {
  return (
    <View style={[styles.wrap, style]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        {/* Yashil squircle (app-icon shakli) */}
        <Rect x={16} y={6} width={68} height={88} rx={30} ry={34} fill={GREEN} />
        {/* Telefon korpusi (oq, to'q kontur) */}
        <Rect
          x={37}
          y={28}
          width={26}
          height={44}
          rx={7}
          ry={7}
          fill="#FFFFFF"
          stroke={DARK}
          strokeWidth={3}
        />
        {/* Karnaycha (yuqori) */}
        <Rect x={45.5} y={33} width={9} height={2.4} rx={1.2} fill={DARK} />
        {/* Home dot (past) */}
        <Circle cx={50} cy={65} r={2.6} fill={DARK} />
      </Svg>

      {showText && (
        <Text style={[styles.text, { color: textColor }]}>Ol-Sot</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  text: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.5,
  },
});
