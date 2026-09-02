import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { ChevronLeft, Calculator, Info } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useQuery } from '@tanstack/react-query';

import { useTheme } from '../hooks/useTheme';
import { wholesaleApi } from '../services/wholesaleApi';
import { Spacing, FontSize, FontWeight, Radius, Shadows } from '../constants/theme';
import { formatUsd } from '../utils/format';

/**
 * Rastamojka kalkulyatori — qiymatlar WholesaleSettings'dan (admin tahrirlaydi):
 * - Bojxona: customsPercent % (default 18)
 * - IMEI (2 sim): imeiUSD $ (default 14)
 * - Yo'l kira (kargo): cargoUSD $ (default 7)
 */
const DEF_CUSTOMS_PCT = 18;
const DEF_IMEI_USD = 14;
const DEF_CARGO_USD = 7;

export default function CustomsCalculatorScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [priceStr, setPriceStr] = useState('');
  const [calculated, setCalculated] = useState(false);

  const { data } = useQuery({
    queryKey: ['wholesale', 'settings'],
    queryFn: () => wholesaleApi.getSettings(),
  });
  const s = data?.settings;
  const customsPct = s?.customsPercent ?? DEF_CUSTOMS_PCT;
  const imeiUSD = s?.imeiUSD ?? DEF_IMEI_USD;
  const cargoUSD = s?.cargoUSD ?? DEF_CARGO_USD;

  const price = parseFloat(priceStr) || 0;

  const result = useMemo(() => {
    if (!price) return null;
    const customs = (price * customsPct) / 100;
    const imei = imeiUSD;
    const cargo = cargoUSD;
    const total = price + customs + imei + cargo;
    return { customs, imei, cargo, total };
  }, [price, customsPct, imeiUSD, cargoUSD]);

  const handleCalculate = () => {
    if (!price) return;
    setCalculated(true);
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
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
              {t('customs.title')}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textMuted }]}>
              {t('customs.subtitle')}
            </Text>
          </View>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            entering={FadeInDown.duration(300)}
            style={[
              styles.inputCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
              Shadows.sm,
            ]}
          >
            <View style={styles.inputIconRow}>
              <View
                style={[
                  styles.calcIconBox,
                  { backgroundColor: colors.primary + '18' },
                ]}
              >
                <Calculator size={24} color={colors.primary} />
              </View>
              <View>
                <Text style={[styles.inputLabel, { color: colors.textMuted }]}>
                  {t('customs.phonePrice')}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.priceInputWrap,
                { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.currencyMark, { color: colors.textMuted }]}>$</Text>
              <TextInput
                value={priceStr}
                onChangeText={(v) => {
                  setPriceStr(v.replace(/[^0-9.]/g, ''));
                  setCalculated(false);
                }}
                placeholder={t('customs.phonePricePlaceholder')}
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
                style={[styles.priceInput, { color: colors.text }]}
              />
            </View>

            <Pressable
              onPress={handleCalculate}
              disabled={!price}
              style={({ pressed }) => [
                styles.calcButton,
                {
                  backgroundColor: price ? colors.primary : colors.surfaceMuted,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text
                style={[
                  styles.calcButtonText,
                  { color: price ? '#FFFFFF' : colors.textMuted },
                ]}
              >
                {t('customs.calculate')}
              </Text>
            </Pressable>
          </Animated.View>

          {calculated && result && (
            <Animated.View
              entering={FadeInDown.duration(400)}
              style={[
                styles.resultCard,
                { backgroundColor: colors.surface, borderColor: colors.border },
                Shadows.md,
              ]}
            >
              <Text style={[styles.resultTitle, { color: colors.text }]}>
                {t('customs.result')}
              </Text>

              <ResultRow
                label={`${t('customs.customsDuty')} (${customsPct}%)`}
                value={`$${formatUsd(result.customs)}`}
                colors={colors}
              />
              <ResultRow
                label={t('customs.imei')}
                value={`$${formatUsd(result.imei)}`}
                colors={colors}
              />
              <ResultRow
                label={t('customs.cargo')}
                value={`$${formatUsd(result.cargo)}`}
                colors={colors}
              />

              <View style={[styles.divider, { backgroundColor: colors.border }]} />

              <View style={styles.totalRow}>
                <Text style={[styles.totalLabel, { color: colors.text }]}>
                  {t('customs.totalCost')}
                </Text>
                <Text style={[styles.totalValue, { color: colors.primary }]}>
                  ${formatUsd(result.total)}
                </Text>
              </View>
            </Animated.View>
          )}

          <Animated.View
            entering={FadeInDown.delay(150).duration(400)}
            style={[
              styles.noteCard,
              { backgroundColor: colors.info + '15', borderColor: colors.info + '30' },
            ]}
          >
            <Info size={18} color={colors.info} />
            <Text style={[styles.noteText, { color: colors.text }]}>
              {t('customs.note')}
            </Text>
          </Animated.View>

          <View style={{ height: Spacing['4xl'] }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const ResultRow: React.FC<{ label: string; value: string; colors: any }> = ({
  label,
  value,
  colors,
}) => (
  <View style={styles.resultRow}>
    <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>{label}</Text>
    <Text style={[styles.resultValue, { color: colors.text }]}>{value}</Text>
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
    paddingBottom: Spacing.lg,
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
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  inputCard: {
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  inputIconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  calcIconBox: {
    width: 48,
    height: 48,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  priceInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.lg,
    height: 60,
    gap: Spacing.sm,
  },
  currencyMark: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
  },
  priceInput: {
    flex: 1,
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.bold,
    letterSpacing: -0.5,
  },
  calcButton: {
    marginTop: Spacing.lg,
    height: 52,
    borderRadius: Radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  calcButtonText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.3,
  },
  resultCard: {
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
    gap: Spacing.sm,
  },
  resultTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.3,
    marginBottom: Spacing.sm,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  resultLabel: {
    fontSize: FontSize.base,
  },
  resultValue: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
    fontVariant: ['tabular-nums'],
  },
  divider: {
    height: 1,
    marginVertical: Spacing.sm,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
  },
  totalLabel: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
  },
  totalValue: {
    fontSize: FontSize['2xl'],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.5,
    fontVariant: ['tabular-nums'],
  },
  noteCard: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    borderWidth: 1,
    alignItems: 'flex-start',
  },
  noteText: {
    flex: 1,
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
});
