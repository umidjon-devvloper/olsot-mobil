import React, { useMemo, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronLeft,
  Plus,
  Minus,
  Check,
  ChevronDown,
  ChevronUp,
  ShoppingCart,
  Tag,
} from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { useTheme } from '../hooks/useTheme';
import { useWholesaleCart } from '../store/wholesaleCartStore';
import { wholesaleApi } from '../services/wholesaleApi';
import { WholesaleOffer } from '../services/types';
import { Loader } from '../components/ui/Loader';
import { sortedOffers, computeCost } from '../utils/wholesale';
import { formatPrice } from '../utils/format';
import {
  Spacing,
  FontSize,
  FontWeight,
  Radius,
  Shadows,
} from '../constants/theme';

export default function WholesaleProductScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();

  const setLine = useWholesaleCart((s) => s.setLine);
  const getItem = useWholesaleCart((s) => s.getItem);

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['wholesale', 'products'],
    queryFn: () => wholesaleApi.getProducts(),
  });
  const { data: settingsData } = useQuery({
    queryKey: ['wholesale', 'settings'],
    queryFn: () => wholesaleApi.getSettings(),
  });

  const product = useMemo(
    () => productsData?.products.find((p) => p._id === id),
    [productsData, id]
  );
  const settings = settingsData?.settings;

  const offers = useMemo(() => (product ? sortedOffers(product) : []), [product]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [expanded, setExpanded] = useState(false);

  // Savatda bo'lsa - mavjud tanlovni tiklash
  useEffect(() => {
    if (!product) return;
    const existing = getItem(product._id);
    if (existing) {
      setQuantity(existing.quantity);
      const matchIdx = offers.findIndex(
        (o) =>
          o.variant === existing.variant &&
          o.condition === existing.condition &&
          o.priceUSD === existing.priceUSD
      );
      setSelectedIdx(matchIdx >= 0 ? matchIdx : 0);
    }
  }, [product?._id, offers.length]);

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <Loader fullScreen />
      </SafeAreaView>
    );
  }

  if (!product) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <Header title="" colors={colors} />
        <View style={styles.center}>
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t('common.notFound')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const selectedOffer: WholesaleOffer | undefined = offers[selectedIdx];
  const cost = computeCost(selectedOffer?.priceUSD || 0, settings, selectedOffer?.extraUSD);
  const visibleOffers = expanded ? offers : offers.slice(0, 3);
  const hiddenCount = offers.length - visibleOffers.length;
  const inCartQty = getItem(product._id)?.quantity || 0;

  const handleAdd = () => {
    if (!selectedOffer) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setLine(product._id, {
      name: product.name,
      condition: selectedOffer.condition,
      variant: selectedOffer.variant,
      priceUSD: selectedOffer.priceUSD,
      quantity,
    });
    router.back();
  };

  const subtitle = [product.brand, product.note].filter(Boolean).join(' · ');
  const grandUZS = cost.totalUZS * quantity;

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Header title={product.name} subtitle={subtitle} colors={colors} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* KANAL NARXLARI */}
        {offers.length > 0 && (
          <Animated.View
            entering={FadeInDown.duration(300)}
            style={[
              styles.card,
              { backgroundColor: colors.surface, borderColor: colors.border },
              Shadows.sm,
            ]}
          >
            <View style={styles.cardHeaderRow}>
              <Tag size={16} color={colors.textMuted} />
              <Text style={[styles.cardHeader, { color: colors.textMuted }]}>
                {t('wholesale.channelPrices')} ({offers.length})
              </Text>
            </View>

            {visibleOffers.map((offer, idx) => {
              const active = idx === selectedIdx;
              const isCheapest = idx === 0;
              return (
                <Pressable
                  key={idx}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setSelectedIdx(idx);
                  }}
                  style={[
                    styles.offerRow,
                    {
                      borderColor: active ? colors.primary : colors.border,
                      backgroundColor: active
                        ? colors.primary + '0D'
                        : 'transparent',
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.radio,
                      {
                        borderColor: active ? colors.primary : colors.borderStrong,
                        backgroundColor: active ? colors.primary : 'transparent',
                      },
                    ]}
                  >
                    {active && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                  </View>

                  <View style={{ flex: 1 }}>
                    <View style={styles.offerTitleRow}>
                      <Text
                        style={[styles.offerCondition, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {offer.condition || t('wholesale.offer')}
                      </Text>
                      {isCheapest && (
                        <View
                          style={[
                            styles.cheapBadge,
                            { backgroundColor: colors.success },
                          ]}
                        >
                          <Text style={styles.cheapBadgeText}>
                            ✓ {t('wholesale.cheapest')}
                          </Text>
                        </View>
                      )}
                    </View>
                    {!!offer.variant && (
                      <Text
                        style={[styles.offerVariant, { color: colors.textMuted }]}
                        numberOfLines={1}
                      >
                        {offer.variant}
                      </Text>
                    )}
                  </View>

                  <Text
                    style={[
                      styles.offerPrice,
                      { color: active ? colors.primary : colors.text },
                    ]}
                  >
                    ${offer.priceUSD}
                  </Text>
                </Pressable>
              );
            })}

            {offers.length > 3 && (
              <Pressable
                onPress={() => setExpanded((e) => !e)}
                style={styles.expandBtn}
                hitSlop={8}
              >
                <Text style={[styles.expandText, { color: colors.primary }]}>
                  {expanded
                    ? t('wholesale.showLess')
                    : t('wholesale.showMore', { n: hiddenCount })}
                </Text>
                {expanded ? (
                  <ChevronUp size={16} color={colors.primary} />
                ) : (
                  <ChevronDown size={16} color={colors.primary} />
                )}
              </Pressable>
            )}
          </Animated.View>
        )}

        {/* TAXMINIY YAKUNIY XARAJAT */}
        <Animated.View
          entering={FadeInDown.duration(300).delay(80)}
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
            Shadows.sm,
          ]}
        >
          <Text style={[styles.costTitle, { color: colors.text }]}>
            {t('wholesale.costTitle')}
          </Text>
          <Text style={[styles.costSubtitle, { color: colors.textMuted }]}>
            {t('wholesale.costSubtitle')}
          </Text>

          <CostRow
            label={t('wholesale.devicePrice')}
            hint={selectedOffer?.condition}
            value={`$${formatPrice(Math.round(cost.device))}`}
            colors={colors}
          />
          {cost.combined ? (
            <CostRow
              label={t('wholesale.landedExtra')}
              value={`$${formatPrice(Math.round(cost.extra))}`}
              colors={colors}
              danger
            />
          ) : (
            <>
              <CostRow
                label={t('wholesale.customs')}
                value={`$${formatPrice(Math.round(cost.customs))}`}
                colors={colors}
              />
              <CostRow
                label={t('wholesale.imei')}
                value={`$${formatPrice(Math.round(cost.imei))}`}
                colors={colors}
              />
              <CostRow
                label={t('wholesale.cargo')}
                value={`$${formatPrice(Math.round(cost.cargo))}`}
                colors={colors}
              />
              <CostRow
                label={t('wholesale.extraTotal')}
                value={`$${formatPrice(Math.round(cost.extra))}`}
                colors={colors}
                danger
              />
            </>
          )}

          <View style={[styles.costDivider, { backgroundColor: colors.border }]} />

          <View style={styles.grandRow}>
            <Text style={[styles.grandLabel, { color: colors.text }]}>
              {t('wholesale.grandTotal')}
            </Text>
            <Text style={[styles.grandValue, { color: colors.success }]}>
              ${formatPrice(Math.round(cost.totalUSD))}
            </Text>
          </View>
          <View
            style={[
              styles.uzsPill,
              { backgroundColor: colors.success + '18' },
            ]}
          >
            <Text style={[styles.uzsText, { color: colors.success }]}>
              ≈ {formatPrice(Math.round(cost.totalUZS))} {t('common.sum')}
            </Text>
          </View>
        </Animated.View>

        {/* MIQDOR */}
        <Animated.View
          entering={FadeInDown.duration(300).delay(160)}
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
            Shadows.sm,
          ]}
        >
          <Text style={[styles.costTitle, { color: colors.text }]}>
            {t('wholesale.quantity')}
          </Text>
          <View style={styles.qtyRow}>
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                setQuantity((q) => Math.max(1, q - 1));
              }}
              style={[styles.qtyBtn, { backgroundColor: colors.surfaceMuted }]}
            >
              <Minus size={20} color={colors.text} />
            </Pressable>
            <TextInput
              value={String(quantity)}
              onChangeText={(txt) => {
                const n = parseInt(txt.replace(/[^0-9]/g, ''), 10);
                setQuantity(Number.isNaN(n) ? 1 : Math.max(1, n));
              }}
              keyboardType="number-pad"
              style={[styles.qtyValue, { color: colors.text }]}
              selectTextOnFocus
            />
            <Pressable
              onPress={() => {
                Haptics.selectionAsync();
                setQuantity((q) => q + 1);
              }}
              style={[styles.qtyBtn, { backgroundColor: colors.primary }]}
            >
              <Plus size={20} color="#FFFFFF" />
            </Pressable>
          </View>

          {quantity > 1 && (
            <Text style={[styles.qtyTotal, { color: colors.textMuted }]}>
              {quantity} × ${formatPrice(Math.round(cost.totalUSD))} ≈{' '}
              {formatPrice(Math.round(grandUZS))} {t('common.sum')}
            </Text>
          )}
        </Animated.View>

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Pastki tugma */}
      <View
        style={[
          styles.bottomBar,
          { backgroundColor: colors.surface, borderTopColor: colors.border },
        ]}
      >
        <Pressable
          onPress={handleAdd}
          style={[styles.addBtn, { backgroundColor: colors.primary }]}
        >
          <ShoppingCart size={20} color="#FFFFFF" />
          <Text style={styles.addBtnText}>
            {inCartQty > 0
              ? t('wholesale.updateCart')
              : t('wholesale.addToCart')}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const Header: React.FC<{ title: string; subtitle?: string; colors: any }> = ({
  title,
  subtitle,
  colors,
}) => (
  <View style={styles.header}>
    <Pressable
      onPress={() => router.back()}
      hitSlop={12}
      style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <ChevronLeft size={22} color={colors.text} />
    </Pressable>
    <View style={{ flex: 1 }}>
      <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
        {title}
      </Text>
      {!!subtitle && (
        <Text style={[styles.subtitle, { color: colors.textMuted }]} numberOfLines={1}>
          {subtitle}
        </Text>
      )}
    </View>
  </View>
);

const CostRow: React.FC<{
  label: string;
  hint?: string;
  value: string;
  colors: any;
  danger?: boolean;
}> = ({ label, hint, value, colors, danger }) => (
  <View style={styles.costRow}>
    <Text
      style={[
        styles.costLabel,
        { color: danger ? colors.danger : colors.textSecondary },
      ]}
    >
      {label}
      {hint ? <Text style={{ color: colors.textMuted }}> ({hint})</Text> : null}
    </Text>
    <Text
      style={[
        styles.costValue,
        { color: danger ? colors.danger : colors.text },
      ]}
    >
      {value}
    </Text>
  </View>
);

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
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xl,
  },
  emptyText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  card: {
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  offerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: Radius.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  offerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  offerCondition: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.2,
  },
  cheapBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  cheapBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: FontWeight.heavy,
  },
  offerVariant: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  offerPrice: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.heavy,
    fontVariant: ['tabular-nums'],
  },
  expandBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: Spacing.sm,
  },
  expandText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  costTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.3,
  },
  costSubtitle: {
    fontSize: FontSize.xs,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  costLabel: {
    fontSize: FontSize.base,
    flex: 1,
  },
  costValue: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    fontVariant: ['tabular-nums'],
  },
  costDivider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  grandRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
  },
  grandLabel: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  grandValue: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  uzsPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.md,
    marginTop: Spacing.sm,
  },
  uzsText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    fontVariant: ['tabular-nums'],
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xl,
    marginTop: Spacing.md,
  },
  qtyBtn: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    minWidth: 60,
    textAlign: 'center',
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.heavy,
    padding: 0,
  },
  qtyTotal: {
    fontSize: FontSize.sm,
    textAlign: 'center',
    marginTop: Spacing.md,
    fontVariant: ['tabular-nums'],
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: 28,
    borderTopWidth: 1,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 54,
    borderRadius: Radius.xl,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
});
