import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Heart } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { Product } from '../../services/types';
import { useTheme } from '../../hooks/useTheme';
import { useML } from '../../hooks/useML';
import { Radius, Spacing, FontSize, FontWeight, Animation, Shadows } from '../../constants/theme';
import { getGradeInfo } from '../../constants/grades';
import { formatPrice } from '../../utils/format';

interface ProductCardProps {
  product: Product;
  onFavoriteToggle?: (id: string) => void;
  variant?: 'grid' | 'list';
  width?: number;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.lg * 2 - Spacing.md) / 2;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onFavoriteToggle,
  variant = 'grid',
  width,
}) => {
  const { colors } = useTheme();
  const { getText } = useML();
  const router = useRouter();
  const scale = useSharedValue(1);
  const heartScale = useSharedValue(1);

  // Lokal optimistik holat. Server hali tasdiqlamagan user-tap bo'lsa,
  // intentRef shu kutilayotgan holatni saqlaydi va prop o'zgarishi
  // bizni orqaga qaytarib qo'ymaydi.
  const [localFav, setLocalFav] = useState<boolean>(product.isFavorite ?? false);
  const intentRef = useRef<boolean | null>(null);
  useEffect(() => {
    const propVal = product.isFavorite ?? false;
    // Server tasdiqladimi? — intent prop bilan tenglashganda intentni tozalaymiz
    if (intentRef.current !== null && intentRef.current === propVal) {
      intentRef.current = null;
    }
    // Kutilayotgan tap yo'q bo'lsa, propga moslashamiz
    if (intentRef.current === null) {
      setLocalFav(propVal);
    }
  }, [product._id, product.isFavorite]);

  const cardWidth = width ?? CARD_WIDTH;
  const finalPrice = product.discountPrice || product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice!) / product.price) * 100)
    : 0;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const heartAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handlePress = () => {
    Haptics.selectionAsync();
    router.push(`/product/${product._id}`);
  };

  const handleFavorite = (e: any) => {
    e.stopPropagation();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = !localFav;
    intentRef.current = next; // user-intentni belgilab qo'yamiz
    setLocalFav(next); // darhol UI ga aks ettirish
    heartScale.value = withSpring(1.3, Animation.springBouncy, () => {
      heartScale.value = withSpring(1, Animation.spring);
    });
    onFavoriteToggle?.(product._id);
  };

  return (
    <AnimatedPressable
      onPressIn={() => {
        scale.value = withSpring(0.97, Animation.spring);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, Animation.spring);
      }}
      onPress={handlePress}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          width: cardWidth,
          borderColor: colors.border,
        },
        animatedStyle,
        Shadows.sm,
      ]}
    >
      {/* Image */}
      <View style={[styles.imageContainer, { backgroundColor: colors.surfaceMuted }]}>
        <Image
          source={{ uri: product.thumbnail || product.images?.[0]?.url }}
          style={styles.image}
          contentFit="contain"
          transition={300}
        />

        {/* Badges */}
        <View style={styles.badges}>
          {hasDiscount && (
            <View style={[styles.discountBadge, { backgroundColor: colors.danger }]}>
              <Text style={styles.discountText}>-{discountPercent}%</Text>
            </View>
          )}
          {product.isNew && !hasDiscount && (
            <View style={[styles.newBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.newText}>NEW</Text>
            </View>
          )}
        </View>

        {/* Grade badge */}
        {(() => {
          const g = getGradeInfo(product.grade);
          if (!g) return null;
          return (
            <View style={[styles.gradeBadge, { backgroundColor: g.color }]}>
              <Text style={styles.gradeBadgeText}>{g.code}</Text>
            </View>
          );
        })()}

        {/* Favorite */}
        <Pressable
          onPress={handleFavorite}
          style={[styles.favoriteButton, { backgroundColor: colors.surface + 'E6' }]}
          hitSlop={8}
        >
          <Animated.View style={heartAnimatedStyle}>
            <Heart
              size={18}
              color={localFav ? colors.danger : colors.textMuted}
              fill={localFav ? colors.danger : 'transparent'}
            />
          </Animated.View>
        </Pressable>
      </View>

      {/* Info */}
      <View style={styles.info}>
        {product.brand && (
          <Text style={[styles.brand, { color: colors.textMuted }]} numberOfLines={1}>
            {product.brand.toUpperCase()}
          </Text>
        )}
        <Text
          style={[styles.title, { color: colors.text }]}
          numberOfLines={2}
        >
          {getText(product.title)}
        </Text>

        <View style={styles.priceRow}>
          <Text
            style={[styles.price, { color: colors.text }]}
            numberOfLines={1}
          >
            {formatPrice(finalPrice)}
          </Text>
          {hasDiscount && (
            <Text
              style={[styles.oldPrice, { color: colors.textMuted }]}
              numberOfLines={1}
            >
              {formatPrice(product.price)}
            </Text>
          )}
        </View>
      </View>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    borderWidth: 1,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badges: {
    position: 'absolute',
    top: Spacing.sm,
    left: Spacing.sm,
    flexDirection: 'row',
    gap: Spacing.xs,
  },
  discountBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  newBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  newText: {
    color: '#FFFFFF',
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
  },
  gradeBadge: {
    position: 'absolute',
    bottom: Spacing.sm,
    left: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.sm,
  },
  gradeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: FontWeight.heavy,
    letterSpacing: 0.5,
  },
  favoriteButton: {
    position: 'absolute',
    top: Spacing.sm,
    right: Spacing.sm,
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    padding: Spacing.md,
    gap: 4,
  },
  brand: {
    fontSize: 10,
    fontWeight: FontWeight.bold,
    letterSpacing: 1,
  },
  title: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    lineHeight: 18,
    minHeight: 36,
    letterSpacing: -0.1,
  },
  // Narx va eski narx ustma-ust: tor kartochkada yonma-yon sig'masdi va
  // "15 500 000" ikki qatorga bo'linib ketardi. minHeight barcha
  // kartochkalar (chegirmali yoki chegirmasiz) bir xil balandlikda
  // qolishini ta'minlaydi.
  priceRow: {
    marginTop: Spacing.xs,
    minHeight: 38,
  },
  price: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.4,
  },
  oldPrice: {
    fontSize: FontSize.xs,
    textDecorationLine: 'line-through',
  },
});
