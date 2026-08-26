import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Dimensions,
  FlatList,
  Share,
  Linking,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { ArrowLeft, Heart, Share2, Phone, Check, MessageCircle } from 'lucide-react-native';
import Animated, {
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  interpolate,
  withSpring,
  Extrapolation,
  FadeInDown,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';

import { useTheme } from '../../hooks/useTheme';
import { useML } from '../../hooks/useML';
import { useToggleFavorite } from '../../hooks/useToggleFavorite';
import { productApi } from '../../services/marketplaceApi';
import { Loader } from '../../components/ui/Loader';
import { Button } from '../../components/ui/Button';
import { ProductCard } from '../../components/product/ProductCard';
import { Spacing, FontSize, FontWeight, Radius, Shadows, Animation } from '../../constants/theme';
import { getGradeInfo } from '../../constants/grades';
import { formatPrice } from '../../utils/format';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const IMAGE_HEIGHT = SCREEN_WIDTH;

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const { getText } = useML();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const toggleFavorite = useToggleFavorite();

  const [imageIndex, setImageIndex] = useState(0);
  const scrollY = useSharedValue(0);
  const [localFav, setLocalFav] = useState<boolean>(false);
  const intentRef = useRef<boolean | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productApi.getProduct(id),
    enabled: !!id,
  });

  // Server data kelganda yoki kesh yangilanganda sinxronlash —
  // user-tap kutilayotgan bo'lsa, faqat tasdiq kelganda almashtiramiz
  useEffect(() => {
    const propVal = data?.product?.isFavorite ?? false;
    if (intentRef.current !== null && intentRef.current === propVal) {
      intentRef.current = null;
    }
    if (intentRef.current === null && data?.product) {
      setLocalFav(propVal);
    }
  }, [id, data?.product?._id, data?.product?.isFavorite]);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  // Header animatsiyasi
  const headerStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollY.value,
      [IMAGE_HEIGHT - 100, IMAGE_HEIGHT - 50],
      [0, 1],
      Extrapolation.CLAMP
    );
    return { opacity };
  });

  // Image parallax
  const imageStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollY.value,
      [-IMAGE_HEIGHT, 0, IMAGE_HEIGHT],
      [-IMAGE_HEIGHT / 2, 0, IMAGE_HEIGHT * 0.4],
      Extrapolation.CLAMP
    );
    const scale = interpolate(
      scrollY.value,
      [-IMAGE_HEIGHT, 0],
      [2, 1],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ translateY }, { scale }],
    };
  });

  if (isLoading || !data) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Loader fullScreen />
      </SafeAreaView>
    );
  }

  const { product, similar } = data;
  const images = product.images?.length > 0 ? product.images : [{ url: product.thumbnail }];
  const finalPrice = product.discountPrice || product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;
  
  // Extract seller contact if it's populated (not a string ID)
  const sellerContact: import('../../services/types').SellerContact | null = 
    product.sellerContact && typeof product.sellerContact !== 'string' 
      ? product.sellerContact 
      : null;

  const handleFavorite = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const next = !localFav;
    intentRef.current = next;
    setLocalFav(next); // darhol UI yangilash
    toggleFavorite.mutate(product._id);
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${getText(product.title)} - ${formatPrice(finalPrice)} so'm`,
      });
    } catch (e) {}
  };

  const conditionLabels: Record<string, string> = {
    new: t('product.new'),
    used: t('product.used'),
    refurbished: t('product.refurbished'),
  };

  // Specifications - Map yoki Object bo'lishi mumkin
  const specs = product.specifications
    ? Array.from(
        product.specifications instanceof Map
          ? product.specifications.entries()
          : Object.entries(product.specifications)
      )
    : [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Floating header */}
      <Animated.View
        style={[
          styles.floatingHeader,
          { paddingTop: insets.top + 8 },
          headerStyle,
        ]}
        pointerEvents="none"
      >
        <BlurView
          intensity={isDark ? 60 : 80}
          tint={isDark ? 'dark' : 'light'}
          style={StyleSheet.absoluteFill}
        />
        <Text
          style={[styles.floatingTitle, { color: colors.text }]}
          numberOfLines={1}
        >
          {getText(product.title)}
        </Text>
      </Animated.View>

      {/* Top action buttons */}
      <View style={[styles.topActions, { top: insets.top + 8 }]}>
        <Pressable
          onPress={() => router.back()}
          style={[styles.actionBtn, { backgroundColor: colors.surface + 'E6' }]}
        >
          <ArrowLeft size={22} color={colors.text} />
        </Pressable>
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          <Pressable
            onPress={handleShare}
            style={[styles.actionBtn, { backgroundColor: colors.surface + 'E6' }]}
          >
            <Share2 size={20} color={colors.text} />
          </Pressable>
          <Pressable
            onPress={handleFavorite}
            style={[styles.actionBtn, { backgroundColor: colors.surface + 'E6' }]}
          >
            <Heart
              size={20}
              color={localFav ? colors.danger : colors.text}
              fill={localFav ? colors.danger : 'transparent'}
            />
          </Pressable>
        </View>
      </View>

      <Animated.ScrollView
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        {/* Image gallery */}
        <View style={[styles.imageContainer, { backgroundColor: colors.surfaceMuted }]}>
          <Animated.View style={[StyleSheet.absoluteFill, imageStyle]}>
            <FlatList
              data={images}
              keyExtractor={(_, i) => i.toString()}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => {
                const i = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
                setImageIndex(i);
              }}
              renderItem={({ item }) => (
                <Image
                  source={{ uri: item.url }}
                  style={styles.image}
                  contentFit="contain"
                  transition={300}
                />
              )}
            />
          </Animated.View>

          {/* Pagination dots */}
          {images.length > 1 && (
            <View style={styles.imageDots}>
              {images.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.imageDot,
                    {
                      backgroundColor:
                        i === imageIndex ? colors.text : colors.textMuted + '60',
                      width: i === imageIndex ? 20 : 6,
                    },
                  ]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Info */}
        <Animated.View entering={FadeInDown.duration(400)} style={styles.infoContainer}>
          {/* Brand & condition */}
          <View style={styles.metaRow}>
            {product.brand && (
              <Text style={[styles.brand, { color: colors.primary }]}>
                {product.brand.toUpperCase()}
              </Text>
            )}
            <View
              style={[
                styles.conditionBadge,
                { backgroundColor: colors.success + '20' },
              ]}
            >
              <Text style={[styles.conditionText, { color: colors.success }]}>
                {conditionLabels[product.condition]}
              </Text>
            </View>
            {(() => {
              const g = getGradeInfo(product.grade);
              if (!g) return null;
              return (
                <Pressable
                  onPress={() => router.push('/grades')}
                  style={[styles.conditionBadge, { backgroundColor: g.color }]}
                >
                  <Text style={[styles.conditionText, { color: '#FFFFFF' }]}>
                    {g.emoji} {g.code}
                  </Text>
                </Pressable>
              );
            })()}
          </View>

          {/* Title */}
          <Text style={[styles.title, { color: colors.text }]}>
            {getText(product.title)}
          </Text>

          {/* Price */}
          <View style={styles.priceContainer}>
            <Text style={[styles.price, { color: colors.text }]}>
              {formatPrice(finalPrice)}
              <Text style={[styles.currency, { color: colors.textSecondary }]}>
                {' '}
                {t('common.sum')}
              </Text>
            </Text>
            {hasDiscount && (
              <View style={styles.discountRow}>
                <Text style={[styles.oldPrice, { color: colors.textMuted }]}>
                  {formatPrice(product.price)}
                </Text>
                <View style={[styles.discountBadge, { backgroundColor: colors.danger }]}>
                  <Text style={styles.discountText}>
                    -{Math.round(((product.price - product.discountPrice!) / product.price) * 100)}%
                  </Text>
                </View>
              </View>
            )}
          </View>

          {/* Stock */}
          <View
            style={[
              styles.stockRow,
              { backgroundColor: product.inStock ? colors.success + '15' : colors.danger + '15' },
            ]}
          >
            <Check size={16} color={product.inStock ? colors.success : colors.danger} />
            <Text
              style={[
                styles.stockText,
                { color: product.inStock ? colors.success : colors.danger },
              ]}
            >
              {product.inStock ? t('product.inStock') : t('product.outOfStock')}
            </Text>
          </View>

          {/* Description */}
          {getText(product.description) ? (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {t('product.description')}
              </Text>
              <Text style={[styles.description, { color: colors.textSecondary }]}>
                {getText(product.description)}
              </Text>
            </View>
          ) : null}

          {/* Specifications */}
          {specs.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {t('product.specifications')}
              </Text>
              <View
                style={[
                  styles.specsContainer,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                {specs.map(([key, value], i) => (
                  <View
                    key={key}
                    style={[
                      styles.specRow,
                      i < specs.length - 1 && {
                        borderBottomWidth: 1,
                        borderBottomColor: colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.specKey, { color: colors.textSecondary }]}>
                      {key}
                    </Text>
                    <Text style={[styles.specValue, { color: colors.text }]}>
                      {String(value)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Similar products */}
          {similar && similar.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {t('product.similar')}
              </Text>
              <FlatList
                horizontal
                data={similar}
                keyExtractor={(item) => item._id}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: Spacing.md }}
                renderItem={({ item }) => (
                  <ProductCard product={item} width={160} />
                )}
              />
            </View>
          )}
        </Animated.View>
      </Animated.ScrollView>

      {/* Bottom action */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, Spacing.lg),
          },
        ]}
      >
        {sellerContact ? (
          <View style={styles.contactButtons}>
            <Pressable
              onPress={() => Linking.openURL(`tel:${sellerContact.phone}`)}
              style={[styles.contactButton, { backgroundColor: colors.primary }]}
            >
              <Phone size={18} color="#FFFFFF" />
              <Text style={styles.contactButtonText}>
                {sellerContact.phone}
              </Text>
            </Pressable>
            {sellerContact.telegram ? (
              <Pressable
                onPress={() => {
                  const username = sellerContact!.telegram!;
                  Linking.openURL(`https://t.me/${username}`);
                }}
                style={[styles.contactButton, { backgroundColor: '#0088cc' }]}
              >
                <MessageCircle size={18} color="#FFFFFF" />
                <Text style={styles.contactButtonText}>
                  {sellerContact.telegram}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <Button
            title={t('product.contactSeller')}
            onPress={() => {}}
            fullWidth
            size="lg"
            icon={<Phone size={18} color="#FFFFFF" />}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  floatingHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 96,
    zIndex: 10,
    paddingHorizontal: 80,
    justifyContent: 'flex-end',
    paddingBottom: Spacing.md,
    overflow: 'hidden',
  },
  floatingTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  topActions: {
    position: 'absolute',
    left: Spacing.lg,
    right: Spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 11,
  },
  actionBtn: {
    width: 42,
    height: 42,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.md,
  },
  imageContainer: {
    width: SCREEN_WIDTH,
    height: IMAGE_HEIGHT,
    overflow: 'hidden',
  },
  image: {
    width: SCREEN_WIDTH,
    height: IMAGE_HEIGHT,
  },
  imageDots: {
    position: 'absolute',
    bottom: Spacing.xl,
    flexDirection: 'row',
    alignSelf: 'center',
    gap: 6,
  },
  imageDot: {
    height: 6,
    borderRadius: 3,
  },
  infoContainer: {
    padding: Spacing.xl,
    backgroundColor: 'transparent',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  brand: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.heavy,
    letterSpacing: 1.2,
  },
  conditionBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.sm,
  },
  conditionText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.3,
  },
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.6,
    lineHeight: 32,
    marginBottom: Spacing.lg,
  },
  priceContainer: {
    marginBottom: Spacing.lg,
  },
  price: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: -1,
  },
  currency: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.medium,
  },
  discountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginTop: 4,
  },
  oldPrice: {
    fontSize: FontSize.md,
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.xs,
  },
  discountText: {
    color: '#FFFFFF',
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.lg,
    alignSelf: 'flex-start',
  },
  stockText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  section: {
    marginTop: Spacing['2xl'],
  },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.3,
    marginBottom: Spacing.md,
  },
  description: {
    fontSize: FontSize.md,
    lineHeight: 24,
  },
  specsContainer: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  specKey: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    flex: 1,
  },
  specValue: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    textAlign: 'right',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
    borderTopWidth: 1,
  },
  contactButtons: {
    gap: Spacing.sm,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
  },
  contactButtonText: {
    color: '#FFFFFF',
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
});
