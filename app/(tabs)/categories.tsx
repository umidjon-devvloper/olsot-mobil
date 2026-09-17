import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Search, X, ShoppingCart, Settings2, PackageSearch } from 'lucide-react-native';

import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/authStore';
import { useWholesaleCart } from '../../store/wholesaleCartStore';
import { wholesaleApi } from '../../services/wholesaleApi';
import { EmptyState } from '../../components/ui/EmptyState';
import {
  WholesaleGridCard,
  WholesaleGridCardSkeleton,
} from '../../components/wholesale/WholesaleGridCard';
import { GRADES } from '../../constants/grades';
import { Spacing, FontSize, FontWeight, Radius } from '../../constants/theme';

// Kondisiya (grad) nomini rangga moslash
const gradeColorFor = (cond: string): string | undefined => {
  const c = cond.toLowerCase().replace(/[^a-z0-9]/g, '');
  const g = GRADES.find(
    (x) => x.code.toLowerCase().replace(/[^a-z0-9]/g, '') === c
  );
  return g?.color;
};

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - Spacing.xl * 2 - Spacing.md) / 2;

export default function CategoriesScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';
  // Shaxsiy xarid (retail) — grad filtri (S+/S1/CPO/AS-IS) ko'rsatilmaydi
  const isPersonal = user?.market === 'shaxsiy';

  const items = useWholesaleCart((s) => s.items);
  const distinctCount = Object.values(items).filter((i) => i.quantity > 0).length;

  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState<string | null>(null);
  const [condition, setCondition] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['wholesale', 'products', user?.market],
    queryFn: () => wholesaleApi.getProducts({ market: user?.market }),
  });

  const products = data?.products || [];

  const brands = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => p.brand && set.add(p.brand));
    return Array.from(set);
  }, [products]);

  // Grad kategoriyalari — barcha 4 daraja doimo ko'rsatiladi (S+, S1, CPO, AS-IS)
  const conditions = GRADES.map((g) => g.code);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (brand && p.brand !== brand) return false;
      if (condition && !(p.offers || []).some((o) => o.condition === condition))
        return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.note.toLowerCase().includes(q)
      );
    });
  }, [products, search, brand, condition]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.text }]}>
            {isPersonal ? t('wholesale.titlePersonal') : t('wholesale.title')}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {isPersonal ? t('wholesale.subtitlePersonal') : t('wholesale.subtitle')}
          </Text>
        </View>
        {isAdmin && (
          <Pressable
            onPress={() => router.push('/wholesale-admin')}
            hitSlop={10}
            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Settings2 size={20} color={colors.primary} />
          </Pressable>
        )}
        <Pressable
          onPress={() => router.push('/wholesale')}
          hitSlop={10}
          style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <ShoppingCart size={20} color={colors.text} />
          {distinctCount > 0 && (
            <View style={[styles.cartDot, { backgroundColor: colors.primary }]}>
              <Text style={styles.cartDotText}>{distinctCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Search */}
      <View
        style={[
          styles.searchContainer,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <Search size={20} color={colors.textMuted} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder={t('wholesale.searchPlaceholder')}
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')} hitSlop={8}>
            <X size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      {/* Kondisiya (grad) filtri — shaxsiy xaridда yashiriladi */}
      {!isPersonal && conditions.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterRow}
          contentContainerStyle={styles.chipsContainer}
        >
          <Chip label={t('wholesale.allBrands')} isActive={!condition} onPress={() => setCondition(null)} colors={colors} />
          {GRADES.map((g) => (
            <Chip
              key={g.code}
              label={`${g.code} · ${t(g.type === 'refurbished' ? 'grades.typeRefurbished' : 'grades.typeUsed')}`}
              isActive={condition === g.code}
              onPress={() => setCondition((v) => (v === g.code ? null : g.code))}
              colors={colors}
              activeColor={g.color}
            />
          ))}
        </ScrollView>
      )}

      {/* Brand filter */}
      {brands.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filterRow}
          contentContainerStyle={styles.chipsContainer}
        >
          <Chip label={t('wholesale.allBrands')} isActive={!brand} onPress={() => setBrand(null)} colors={colors} />
          {brands.map((b) => (
            <Chip
              key={b}
              label={b}
              isActive={brand === b}
              onPress={() => setBrand((v) => (v === b ? null : b))}
              colors={colors}
            />
          ))}
        </ScrollView>
      )}

      {isLoading ? (
        <View style={[styles.list, styles.skeletonGrid]}>
          {Array.from({ length: 8 }).map((_, i) => (
            <WholesaleGridCardSkeleton key={i} colors={colors} width={CARD_WIDTH} />
          ))}
        </View>
      ) : filtered.length === 0 ? (
        <EmptyState
          title={t('common.notFound')}
          description={t('wholesale.empty')}
          icon={<PackageSearch size={36} color={colors.textMuted} />}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item._id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.row}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
          }
          renderItem={({ item, index }) => (
            <WholesaleGridCard
              product={item}
              cartQty={items[item._id]?.quantity || 0}
              onPress={() =>
                router.push({ pathname: '/wholesale-product', params: { id: item._id } })
              }
              colors={colors}
              t={t}
              width={CARD_WIDTH}
              index={index}
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const Chip: React.FC<{
  label: string;
  isActive: boolean;
  onPress: () => void;
  colors: any;
  activeColor?: string;
}> = ({ label, isActive, onPress, colors, activeColor }) => {
  const bg = activeColor || colors.primary;
  return (
  <Pressable
    onPress={onPress}
    style={[
      styles.chip,
      {
        backgroundColor: isActive ? bg : colors.surface,
        borderColor: isActive ? bg : colors.border,
      },
    ]}
  >
    <Text
      style={[styles.chipText, { color: isActive ? '#FFFFFF' : colors.text }]}
      numberOfLines={1}
    >
      {label}
    </Text>
  </Pressable>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartDot: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartDotText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: FontWeight.heavy,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    height: 50,
    borderRadius: Radius.xl,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    height: '100%',
  },
  filterRow: {
    flexGrow: 0,
    flexShrink: 0,
    marginTop: Spacing.md,
  },
  chipsContainer: {
    paddingHorizontal: Spacing.xl,
    gap: Spacing.sm,
  },
  chip: {
    height: 36,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.full,
    borderWidth: 1,
    marginRight: Spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  list: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: 120,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  row: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
});
