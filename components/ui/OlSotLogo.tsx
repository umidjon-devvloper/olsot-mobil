import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Path, Rect, Polyline, Polygon } from 'react-native-svg';

import { FontSize, FontWeight, Spacing } from '../../constants/theme';

const GREEN = '#2E9E4F';
const GRAY = '#4B4B52';

interface Props {
  size?: number;
  showText?: boolean;
  textColor?: string;
  style?: any;
}

/**
 * Ol-Sot logo — yashil olti burchak qalqon ichida telefon va
 * o'sish/ayirboshlash strelkalari, ostida "OL-SOT" matni.
 */
export const OlSotLogo: React.FC<Props> = ({
  size = 120,
  showText = true,
  textColor = GRAY,
  style,
}) => {
  return (
    <View style={[styles.wrap, style]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* Qalqon (yashil, olti burchak) */}
        <Path
          d="M65 24 H135 L168 54 V108 L100 176 L32 108 V54 Z"
          stroke={GREEN}
          strokeWidth={11}
          strokeLinejoin="round"
          fill="none"
        />

        {/* Telefon */}
        <Rect
          x={76}
          y={58}
          width={48}
          height={88}
          rx={12}
          ry={12}
          stroke={GRAY}
          strokeWidth={6}
          fill="none"
        />
        {/* Karnaycha */}
        <Rect x={92} y={67} width={16} height={3.4} rx={1.7} fill={GRAY} />
        {/* Home indikator */}
        <Rect x={90} y={133} width={20} height={3.4} rx={1.7} fill={GRAY} />

        {/* O'sish chizig'i (zigzag) */}
        <Polyline
          points="58,120 82,98 102,114 138,78"
          stroke={GREEN}
          strokeWidth={7}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {/* Yuqori-o'ng strelka */}
        <Polygon points="150,64 132,70 146,84" fill={GREEN} />
        {/* Past-chap strelka */}
        <Polygon points="46,132 64,126 50,112" fill={GREEN} />
      </Svg>

      {showText && (
        <Text style={[styles.text, { color: textColor }]}>OL-SOT</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: 3,
    marginTop: Spacing.xs,
  },
});
