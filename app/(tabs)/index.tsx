import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
  Dimensions,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, Bell,  ChevronRight, Sparkles } from 'lucide-react-native';
import Animated, {
  FadeInDown,
  FadeIn,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/authStore';
import { useML } from '../../hooks/useML';
import { productApi, categoryApi, favoriteApi } from '../../services/marketplaceApi';
import { ProductCard } from '../../components/product/ProductCard';
import { Loader } from '../../components/ui/Loader';
import { Spacing, FontSize, FontWeight, Radius, Shadows } from '../../constants/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CATEGORY_SIZE = (SCREEN_WIDTH - Spacing.xl * 2 - Spacing.md * 3) / 4;
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.xl * 2 - Spacing.md) / 2;

export default function HomeScreen() {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { getText } = useML();
  const queryClient = useQueryClient();

  // Categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryApi.getCategories(),
  });

  // Featured products
  const { data: featuredData, refetch: refetchFeatured } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => productApi.getProducts({ featured: true, limit: 6 }),
  });

  // New products
  const {
    data: newData,
    refetch: refetchNew,
    isLoading,
  } = useQuery({
    queryKey: ['products', 'new'],
    queryFn: () => productApi.getProducts({ sort: 'newest', limit: 8 }),
  });

  const handleRefresh = useCallback(async () => {
    await Promise.all([refetchFeatured(), refetchNew()]);
  }, [refetchFeatured, refetchNew]);

  const handleFavoriteToggle = async (productId: string) => {
    try {
      await favoriteApi.toggleFavorite(productId);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    } catch (e) {
      // ignore
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Loader fullScreen />
      </SafeAreaView>
    );
  }

  const greeting = user?.name || t('home.greeting');
  const categories = categoriesData?.categories || [];
  const featured = featuredData?.products || [];
  const newProducts = newData?.products || [];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <Animated.View
          entering={FadeIn.duration(400)}
          style={styles.header}
        >
          <View style={styles.headerLeft}>
            <Text style={[styles.greetingLabel, { color: colors.textMuted }]}>
              {t('home.greeting')}
            </Text>
            <Text style={[styles.greetingName, { color: colors.text }]}>
              {greeting} 👋
            </Text>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => router.push('/ai')}
              style={[styles.headerBtn, { backgroundColor: colors.surface }]}
              hitSlop={8}
            >
              <Sparkles size={20} color={colors.primary} />
            </Pressable>

            <Pressable
              onPress={() => router.push('/notifications')}
              style={[styles.notifBtn, { backgroundColor: colors.surface }]}
              hitSlop={8}
            >
              <Bell size={20} color={colors.text} />
              <View style={[styles.notifDot, { backgroundColor: colors.primary }]} />
            </Pressable>
          </View>
        </Animated.View>

        {/* Search */}
        <Animated.View entering={FadeInDown.duration(500).delay(100)}>
          <Pressable
            onPress={() => router.push('/(tabs)/categories')}
            style={[styles.searchBox, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Search size={20} color={colors.textMuted} />
            <Text style={[styles.searchText, { color: colors.textMuted }]}>
              {t('home.searchPlaceholder')}
            </Text>
          </Pressable>
        </Animated.View>

        {/* AI Banner */}
        <Animated.View entering={FadeInDown.duration(500).delay(200)}>
          <Pressable onPress={() => router.push('/ai')} style={styles.banner}>
            <LinearGradient
              colors={['#6366F1', '#8B5CF6', '#EC4899']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bannerGradient}
            >
              {/* Decorative circles */}
              <View style={[styles.bannerCircle, styles.bannerCircle1]} />
              <View style={[styles.bannerCircle, styles.bannerCircle2]} />

              <View style={styles.bannerContent}>
                <View style={styles.bannerIconBox}>
                  <Sparkles size={24} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.bannerTitle}>{t('ai.title')}</Text>
                  <Text style={styles.bannerSubtitle}>
                    {t('ai.welcomeDesc')}
                  </Text>
                </View>
                <ChevronRight size={20} color="#FFFFFF" />
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {/* Categories */}
        <Animated.View entering={FadeInDown.duration(500).delay(300)}>
          <SectionHeader
            title={t('home.categories')}
            onPress={() => router.push('/(tabs)/categories')}
          />
          <FlatList
            horizontal
            data={categories.slice(0, 8)}
            keyExtractor={(item) => item._id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesContent}
            renderItem={({ item }) => (
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/categories',
                    params: { categoryId: item._id },
                  })
                }
                style={styles.categoryItem}
              >
                <View
                  style={[
                    styles.categoryIcon,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                  ]}
                >
                  <Text style={styles.categoryEmoji}>{item.icon || '📦'}</Text>
                </View>
                <Text
                  style={[styles.categoryLabel, { color: colors.text }]}
                  numberOfLines={1}
                >
                  {getText(item.name)}
                </Text>
              </Pressable>
            )}
          />
        </Animated.View>

        {/* Featured */}
        {featured.length > 0 && (
          <Animated.View entering={FadeInDown.duration(500).delay(400)}>
            <SectionHeader title={t('home.featured')} />
            <FlatList
              horizontal
              data={featured}
              keyExtractor={(item) => item._id}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              renderItem={({ item }) => (
                <View style={{ marginRight: Spacing.md }}>
                  <ProductCard
                    product={item}
                    onFavoriteToggle={handleFavoriteToggle}
                    width={170}
                  />
                </View>
              )}
            />
          </Animated.View>
        )}

        {/* New Arrivals */}
        {newProducts.length > 0 && (
          <Animated.View entering={FadeInDown.duration(500).delay(500)}>
            <SectionHeader title={t('home.newArrivals')} />
            <View style={styles.gridContainer}>
              {newProducts.map((product) => (
                <View key={product._id} style={styles.gridItem}>
                  <ProductCard
                    product={product}
                    onFavoriteToggle={handleFavoriteToggle}
                  />
                </View>
              ))}
            </View>
          </Animated.View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const SectionHeader: React.FC<{ title: string; onPress?: () => void }> = ({
  title,
  onPress,
}) => {
  const { colors } = useTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      {onPress && (
        <Pressable onPress={onPress} hitSlop={8} style={styles.seeAll}>
          <Text style={[styles.seeAllText, { color: colors.primary }]}>
            {t('common.seeAll')}
          </Text>
          <ChevronRight size={16} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingBottom: Spacing['3xl'],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  headerLeft: {
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    marginBottom: 2,
  },
  greetingName: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.5,
  },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 11,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    height: 52,
    borderRadius: Radius.xl,
    borderWidth: 1,
  },
  searchText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  banner: {
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.xl,
    borderRadius: Radius['2xl'],
    overflow: 'hidden',
    ...Shadows.lg,
  },
  bannerGradient: {
    padding: Spacing.lg,
    minHeight: 100,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  bannerCircle: {
    position: 'absolute',
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  bannerCircle1: {
    width: 120,
    height: 120,
    top: -40,
    right: -30,
  },
  bannerCircle2: {
    width: 80,
    height: 80,
    bottom: -30,
    right: 50,
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    zIndex: 1,
  },
  bannerIconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.3,
  },
  bannerSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: FontSize.xs,
    marginTop: 2,
    lineHeight: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing['2xl'],
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.5,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  categoriesContent: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  categoryItem: {
    width: CATEGORY_SIZE,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  categoryIcon: {
    width: CATEGORY_SIZE,
    height: CATEGORY_SIZE,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  categoryEmoji: {
    fontSize: 28,
  },
  categoryLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    textAlign: 'center',
  },
  horizontalList: {
    paddingHorizontal: Spacing.xl,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  gridItem: {
    width: CARD_WIDTH,
  },
});
