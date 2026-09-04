import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { ChevronLeft, Truck, Search, X } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useQuery } from '@tanstack/react-query';

import { useTheme } from '../hooks/useTheme';
import { wholesaleApi } from '../services/wholesaleApi';
import { Spacing, FontSize, FontWeight, Radius, Shadows } from '../constants/theme';

export default function CargoPricesScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [search, setSearch] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['wholesale', 'cargo'],
    queryFn: () => wholesaleApi.getCargoPrices(),
    staleTime: 5 * 60 * 1000,
  });

  const items = data?.items || [];
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.name.toLowerCase().includes(q) || i.storage.toLowerCase().includes(q)
    );
  }, [items, search]);

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={12}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <ChevronLeft size={22} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.text }]}>
            {t('cargo.title')}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {t('cargo.subtitle')}
          </Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Search size={18} color={colors.textMuted} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder={t('cargo.searchPlaceholder')}
            placeholderTextColor={colors.textMuted}
            style={[styles.searchInput, { color: colors.text }]}
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch('')} hitSlop={8}>
              <X size={18} color={colors.textMuted} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {isLoading ? (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.sm]}>
            {Array.from({ length: 8 }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.row,
                  i > 0 && { borderTopColor: colors.border, borderTopWidth: 1 },
                ]}
              >
                <View style={[styles.skel, { backgroundColor: colors.surfaceMuted, width: '45%' }]} />
                <View style={[styles.skel, { backgroundColor: colors.surfaceMuted, width: 48 }]} />
              </View>
            ))}
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.empty}>
            <Truck size={44} color={colors.textMuted} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {t('cargo.empty')}
            </Text>
          </View>
        ) : (
          <Animated.View
            entering={FadeInDown.duration(300)}
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
              Shadows.sm,
            ]}
          >
            {/* Column headers */}
            <View style={[styles.row, styles.headerRow]}>
              <Text style={[styles.colModel, styles.colHeadText, { color: colors.textMuted }]}>
                {t('cargo.model')}
              </Text>
              <Text style={[styles.colStorage, styles.colHeadText, { color: colors.textMuted }]}>
                {t('cargo.storage')}
              </Text>
              <Text style={[styles.colPrice, styles.colHeadText, { color: colors.textMuted }]}>
                {t('cargo.price')}
              </Text>
            </View>

            {filtered.map((item, i) => (
              <View
                key={item._id || `${item.name}-${item.storage}-${i}`}
                style={[styles.row, { borderTopColor: colors.border, borderTopWidth: 1 }]}
              >
                <Text style={[styles.colModel, styles.modelText, { color: colors.text }]} numberOfLines={1}>
                  {item.name}
                </Text>
                <View style={styles.colStorage}>
                  <View style={[styles.storageChip, { backgroundColor: colors.surfaceMuted }]}>
                    <Text style={[styles.storageText, { color: colors.textSecondary }]}>
                      {item.storage}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.colPrice, styles.priceText, { color: colors.primary }]}>
                  ${item.priceUSD}
                </Text>
              </View>
            ))}
          </Animated.View>
        )}

        <View style={{ height: Spacing['4xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  searchWrap: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    borderWidth: 1,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.lg,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSize.base,
    padding: 0,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
  },
  card: {
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  headerRow: {
    paddingVertical: Spacing.sm,
  },
  colHeadText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  colModel: { flex: 1 },
  colStorage: { width: 90, alignItems: 'flex-start' },
  colPrice: { width: 64, textAlign: 'right' },
  modelText: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
  },
  storageChip: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.md,
  },
  storageText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  priceText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.heavy,
    fontVariant: ['tabular-nums'],
  },
  skel: {
    height: 16,
    borderRadius: Radius.sm,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing['4xl'],
  },
  emptyText: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
  },
});
