import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Search, X } from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useTheme } from '../../hooks/useTheme';
import { useML } from '../../hooks/useML';
import { categoryApi, productApi, favoriteApi } from '../../services/marketplaceApi';
import { ProductCard } from '../../components/product/ProductCard';
import { Loader } from '../../components/ui/Loader';
import { EmptyState } from '../../components/ui/EmptyState';
import { Spacing, FontSize, FontWeight, Radius } from '../../constants/theme';

export default function CategoriesScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { getText } = useML();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ categoryId?: string }>();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    params.categoryId || null
  );
  const [refreshing, setRefreshing] = useState(false);

  const { data: categoriesData, refetch: refetchCategories } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoryApi.getCategories(),
  });

  const { data: productsData, isLoading, refetch: refetchProducts } = useQuery({
    queryKey: ['products', selectedCategory, search],
    queryFn: () =>
      productApi.getProducts({
        category: selectedCategory || undefined,
        search: search || undefined,
        limit: 50,
      }),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchCategories(), refetchProducts()]);
    setRefreshing(false);
  };

  const handleFavoriteToggle = async (productId: string) => {
    try {
      await favoriteApi.toggleFavorite(productId);
      queryClient.invalidateQueries({ queryKey: ['products'] });
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
    } catch (e) {}
  };

  const categories = categoriesData?.categories || [];
  const products = productsData?.products || [];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t('categories.title')}
        </Text>
      </View>

      {/* Search bar */}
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
          placeholder={t('home.searchPlaceholder')}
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

      {/* Categories filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoriesContainer}
      >
        <CategoryChip
          label={t('common.seeAll')}
          isActive={!selectedCategory}
          onPress={() => setSelectedCategory(null)}
          colors={colors}
        />
        {categories.map((cat) => (
          <CategoryChip
            key={cat._id}
            label={`${cat.icon || ''} ${getText(cat.name)}`.trim()}
            isActive={selectedCategory === cat._id}
            onPress={() => setSelectedCategory(cat._id)}
            colors={colors}
          />
        ))}
      </ScrollView>

      {/* Products grid */}
      {isLoading ? (
        <Loader fullScreen />
      ) : products.length === 0 ? (
        <EmptyState
          title={t('common.notFound')}
          description={t('categories.noProducts')}
          icon={<Search size={36} color={colors.textMuted} />}
        />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.productsList}
          columnWrapperStyle={styles.productRow}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeIn.delay(index * 30)}>
              <ProductCard
                product={item}
                onFavoriteToggle={handleFavoriteToggle}
              />
            </Animated.View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const CategoryChip: React.FC<{
  label: string;
  isActive: boolean;
  onPress: () => void;
  colors: any;
}> = ({ label, isActive, onPress, colors }) => (
  <Pressable
    onPress={onPress}
    style={[
      styles.chip,
      {
        backgroundColor: isActive ? colors.primary : colors.surface,
        borderColor: isActive ? colors.primary : colors.border,
      },
    ]}
  >
    <Text
      style={[
        styles.chipText,
        { color: isActive ? '#FFFFFF' : colors.text },
      ]}
      numberOfLines={1}
    >
      {label}
    </Text>
  </Pressable>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.7,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginHorizontal: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    height: 52,
    borderRadius: Radius.xl,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    height: '100%',
  },
  // ✅ TO'G'RILANGAN: categoriesContainer
  categoriesContainer: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,   // Spacing.lg → Spacing.md (kamroq bo'shliq)
    gap: Spacing.sm,
  },
  // ✅ TO'G'RILANGAN: chip - fixed height qo'shildi
  chip: {
    height: 36,                    // ✅ asosiy tuzatish: fixed height
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.full,
    borderWidth: 1,
    marginRight: Spacing.sm,
    alignItems: 'center',          // ✅ text gorizontal markaz
    justifyContent: 'center',      // ✅ text vertikal markaz
  },
  chipText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
  productsList: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: 120,
  },
  productRow: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
});