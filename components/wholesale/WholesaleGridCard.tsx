import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Image } from 'react-native';
import { Boxes } from 'lucide-react-native';
import Animated, {
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { WholesaleProduct } from '../../services/types';
import { minPriceUSD } from '../../utils/wholesale';
import { Spacing, FontSize, FontWeight, Radius, Shadows } from '../../constants/theme';

/**
 * Yuklanish paytida ko'rsatiladigan skeleton kartochka (pulse animatsiyali)
 */
export const WholesaleGridCardSkeleton: React.FC<{ colors: any; width: number }> = ({
  colors,
  width,
}) => {
  const pulse = useSharedValue(0.4);
  useEffect(() => {
    pulse.value = withRepeat(withTiming(0.9, { duration: 700 }), -1, true);
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));
  const bar = (w: any, h: number, mt = 0) => (
    <View
      style={{
        width: w,
        height: h,
        borderRadius: 6,
        marginTop: mt,
        backgroundColor: colors.surfaceMuted,
      }}
    />
  );
  return (
    <Animated.View
      style={[
        styles.card,
        { width, backgroundColor: colors.surface, borderColor: colors.border },
        style,
      ]}
    >
      <View style={[styles.icon, { backgroundColor: colors.surfaceMuted, marginBottom: Spacing.md }]} />
      {bar('80%', 14)}
      {bar('55%', 14, 6)}
      {bar('40%', 12, 16)}
    </Animated.View>
  );
};

interface Props {
  product: WholesaleProduct;
  cartQty: number;
  onPress: () => void;
  colors: any;
  t: (k: string, o?: any) => string;
  width: number;
  index?: number;
}

/**
 * Ulgurji mahsulot kartochkasi (rasmsiz) - to'r ko'rinishi uchun.
 */
export const WholesaleGridCard: React.FC<Props> = ({
  product,
  cartQty,
  onPress,
  colors,
  t,
  width,
  index = 0,
}) => {
  const active = cartQty > 0;
  const subtitle = [product.brand, product.note].filter(Boolean).join(' · ');
  const min = minPriceUSD(product);
  const offerCount = product.offers?.length || 0;

  return (
    <Animated.View entering={FadeIn.duration(240).delay(Math.min(index * 30, 300))}>
      <Pressable
        onPress={onPress}
        style={[
          styles.card,
          {
            width,
            backgroundColor: colors.surface,
            borderColor: active ? colors.primary : colors.border,
          },
          Shadows.sm,
        ]}
      >
        <View style={styles.topRow}>
          {product.image ? (
            <Image
              source={{ uri: product.image }}
              style={[styles.imageBox, { backgroundColor: colors.surfaceMuted }]}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.icon, { backgroundColor: colors.primary + '18' }]}>
              <Boxes size={20} color={colors.primary} />
            </View>
          )}
          {active && (
            <View style={[styles.qtyBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.qtyBadgeText}>{cartQty}</Text>
            </View>
          )}
        </View>

        <Text style={[styles.name, { color: colors.text }]} numberOfLines={2}>
          {product.name}
        </Text>
        {!!subtitle && (
          <Text style={[styles.sub, { color: colors.textMuted }]} numberOfLines={1}>
            {subtitle}
          </Text>
        )}

        <View style={styles.bottomRow}>
          {min != null ? (
            <Text style={[styles.price, { color: colors.primary }]}>
              {t('wholesale.from')} ${min}
            </Text>
          ) : (
            <Text style={[styles.price, { color: colors.textMuted }]}>—</Text>
          )}
          {offerCount > 1 && (
            <Text style={[styles.offers, { color: colors.textMuted }]}>
              {t('wholesale.offersCount', { n: offerCount })}
            </Text>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    minHeight: 150,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  icon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageBox: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
  },
  qtyBadge: {
    minWidth: 28,
    height: 28,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBadgeText: {
    color: '#FFFFFF',
    fontSize: FontSize.sm,
    fontWeight: FontWeight.heavy,
  },
  name: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.2,
    lineHeight: 20,
    minHeight: 40,
  },
  sub: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
  bottomRow: {
    marginTop: Spacing.md,
  },
  price: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.heavy,
  },
  offers: {
    fontSize: FontSize.xs,
    marginTop: 2,
  },
});
