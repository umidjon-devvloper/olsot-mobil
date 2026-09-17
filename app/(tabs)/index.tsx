import React, { useCallback, useState } from 'react';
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
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  Bell,
  ChevronRight,
  Sparkles,
  Award,
  Calculator,
  Wallet,
  Truck,
  ShoppingCart,
} from 'lucide-react-native';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/authStore';
import { useWholesaleCart } from '../../store/wholesaleCartStore';
import { wholesaleApi } from '../../services/wholesaleApi';
import {
  WholesaleGridCard,
  WholesaleGridCardSkeleton,
} from '../../components/wholesale/WholesaleGridCard';
import { Spacing, FontSize, FontWeight, Radius, Shadows } from '../../constants/theme';
import { OlSotLogo } from '../../components/ui/OlSotLogo';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.xl * 2 - Spacing.md) / 2;

export default function HomeScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  // Shaxsiy xarid (retail) — B2B narsalar (gradlar, rastamojka, cargo, xizmat haqi) ko'rsatilmaydi
  const isPersonal = user?.market === 'shaxsiy';
  const [refreshing, setRefreshing] = useState(false);

  const cartItems = useWholesaleCart((s) => s.items);
  const cartCount = Object.values(cartItems).filter((i) => i.quantity > 0).length;

  const {
    data: wholesaleData,
    refetch: refetchWholesale,
    isLoading,
  } = useQuery({
    queryKey: ['wholesale', 'products', 'home', user?.market],
    queryFn: () => wholesaleApi.getProducts({ limit: 6, market: user?.market }),
  });

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetchWholesale();
    setRefreshing(false);
  }, [refetchWholesale]);

  if (isLoading) {
    const sk = (w: any, h: number, r = 8) => (
      <View style={{ width: w, height: h, borderRadius: r, backgroundColor: colors.surfaceMuted }} />
    );
    return (
      <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            {sk(70, 12)}
            <View style={{ height: 8 }} />
            {sk(150, 22)}
          </View>
          <View style={styles.headerActions}>
            {sk(44, 44, 14)}
            {sk(44, 44, 14)}
            {sk(44, 44, 14)}
          </View>
        </View>
        <View style={{ marginHorizontal: Spacing.xl }}>{sk('100%', 52, Radius.xl)}</View>
        <View style={[styles.shortcutsRow]}>
          {sk('31%', 92, Radius.xl)}
          {sk('31%', 92, Radius.xl)}
          {sk('31%', 92, Radius.xl)}
        </View>
        <View style={{ marginHorizontal: Spacing.xl, marginTop: Spacing.lg }}>
          {sk('100%', 100, Radius['2xl'])}
        </View>
        <View style={{ paddingHorizontal: Spacing.xl, marginTop: Spacing['2xl'], marginBottom: Spacing.lg }}>
          {sk(180, 22)}
        </View>
        <View style={styles.grid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <WholesaleGridCardSkeleton key={i} colors={colors} width={CARD_WIDTH} />
          ))}
        </View>
      </SafeAreaView>
    );
  }

  const wholesaleProducts = wholesaleData?.products || [];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />
        }
      >
        {/* Header */}
        <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
          <View style={styles.headerLeft}>
            <OlSotLogo size={40} showText textColor={colors.text} />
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
              onPress={() => router.push('/wholesale')}
              style={[styles.headerBtn, { backgroundColor: colors.surface }]}
              hitSlop={8}
            >
              <ShoppingCart size={20} color={colors.text} />
              {cartCount > 0 && (
                <View style={[styles.cartDot, { backgroundColor: colors.primary }]}>
                  <Text style={styles.cartDotText}>{cartCount}</Text>
                </View>
              )}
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
              {t('wholesale.searchPlaceholder')}
            </Text>
          </Pressable>
        </Animated.View>

        {/* Info shortcuts — faqat B2B panellar uchun (shaxsiy xaridda yashiriladi) */}
        {!isPersonal && (
          <Animated.View entering={FadeInDown.duration(500).delay(180)}>
            <View style={styles.shortcutsRow}>
              <ShortcutCard
                icon={<Award size={20} color="#10B981" />}
                label={t('grades.title')}
                color="#10B981"
                onPress={() => router.push('/grades')}
                colors={colors}
              />
              <ShortcutCard
                icon={<Calculator size={20} color="#3B82F6" />}
                label={t('customs.title')}
                color="#3B82F6"
                onPress={() => router.push('/customs-calculator')}
                colors={colors}
              />
              <ShortcutCard
                icon={<Wallet size={20} color="#F59E0B" />}
                label={t('serviceFees.title')}
                color="#F59E0B"
                onPress={() => router.push('/service-fees')}
                colors={colors}
              />
              <ShortcutCard
                icon={<Truck size={20} color="#8B5CF6" />}
                label={t('cargo.title')}
                color="#8B5CF6"
                onPress={() => router.push('/cargo-prices')}
                colors={colors}
              />
            </View>
          </Animated.View>
        )}

        {/* AI Banner */}
        <Animated.View entering={FadeInDown.duration(500).delay(220)}>
          <Pressable onPress={() => router.push('/ai')} style={styles.banner}>
            <LinearGradient
              colors={['#6366F1', '#8B5CF6', '#EC4899']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bannerGradient}
            >
              <View style={[styles.bannerCircle, styles.bannerCircle1]} />
              <View style={[styles.bannerCircle, styles.bannerCircle2]} />
              <View style={styles.bannerContent}>
                <View style={styles.bannerIconBox}>
                  <Sparkles size={24} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.bannerTitle}>{t('ai.title')}</Text>
                  <Text style={styles.bannerSubtitle}>{t('ai.welcomeDesc')}</Text>
                </View>
                <ChevronRight size={20} color="#FFFFFF" />
              </View>
            </LinearGradient>
          </Pressable>
        </Animated.View>

        {/* Ulgurji (Dubaydan) */}
        <Animated.View entering={FadeInDown.duration(500).delay(300)}>
          <SectionHeader
            title={isPersonal ? t('wholesale.homeTitlePersonal') : t('wholesale.homeTitle')}
            onPress={() => router.push('/(tabs)/categories')}
          />
          {wholesaleProducts.length > 0 ? (
            <View style={styles.grid}>
              {wholesaleProducts.map((product, index) => (
                <WholesaleGridCard
                  key={product._id}
                  product={product}
                  cartQty={cartItems[product._id]?.quantity || 0}
                  onPress={() =>
                    router.push({ pathname: '/wholesale-product', params: { id: product._id } })
                  }
                  colors={colors}
                  t={t}
                  width={CARD_WIDTH}
                  index={index}
                />
              ))}
            </View>
          ) : (
            <Text style={[styles.emptyHint, { color: colors.textMuted }]}>
              {t('wholesale.empty')}
            </Text>
          )}
        </Animated.View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const ShortcutCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  color: string;
  onPress: () => void;
  colors: any;
}> = ({ icon, label, color, onPress, colors }) => (
  <Pressable
    onPress={onPress}
    style={[styles.shortcutCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
  >
    <View style={[styles.shortcutIcon, { backgroundColor: color + '18' }]}>{icon}</View>
    <Text style={[styles.shortcutLabel, { color: colors.text }]} numberOfLines={2}>
      {label}
    </Text>
  </Pressable>
);

const SectionHeader: React.FC<{ title: string; onPress?: () => void }> = ({ title, onPress }) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  return (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      {onPress && (
        <Pressable onPress={onPress} hitSlop={8} style={styles.seeAll}>
          <Text style={[styles.seeAllText, { color: colors.primary }]}>{t('common.seeAll')}</Text>
          <ChevronRight size={16} color={colors.primary} />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: Spacing['3xl'] },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  headerLeft: { flex: 1 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  cartDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartDotText: { color: '#FFFFFF', fontSize: 10, fontWeight: FontWeight.heavy },
  greetingLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, marginBottom: 2 },
  greetingName: { fontSize: FontSize['2xl'], fontWeight: FontWeight.heavy, letterSpacing: -0.5 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  brandText: { fontSize: FontSize.xl, fontWeight: FontWeight.heavy, letterSpacing: 1.5 },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifDot: { position: 'absolute', top: 11, right: 11, width: 8, height: 8, borderRadius: 4 },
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
  searchText: { fontSize: FontSize.md, fontWeight: FontWeight.medium },
  shortcutsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xl,
  },
  shortcutCard: {
    flexBasis: '47%',
    flexGrow: 1,
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.sm,
    alignItems: 'flex-start',
    minHeight: 92,
  },
  shortcutIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcutLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.1,
    lineHeight: 14,
  },
  banner: {
    marginHorizontal: Spacing.xl,
    marginTop: Spacing.lg,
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
  bannerCircle: { position: 'absolute', borderRadius: 9999, backgroundColor: 'rgba(255, 255, 255, 0.15)' },
  bannerCircle1: { width: 120, height: 120, top: -40, right: -30 },
  bannerCircle2: { width: 80, height: 80, bottom: -30, right: 50 },
  bannerContent: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, zIndex: 1 },
  bannerIconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerTitle: { color: '#FFFFFF', fontSize: FontSize.lg, fontWeight: FontWeight.bold, letterSpacing: -0.3 },
  bannerSubtitle: { color: 'rgba(255, 255, 255, 0.9)', fontSize: FontSize.xs, marginTop: 2, lineHeight: 16 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing['2xl'],
    marginBottom: Spacing.lg,
  },
  sectionTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.heavy, letterSpacing: -0.5 },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  seeAllText: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.xl,
    gap: Spacing.md,
  },
  emptyHint: {
    fontSize: FontSize.md,
    textAlign: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
  },
});
