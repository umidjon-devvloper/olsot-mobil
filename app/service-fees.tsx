import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronLeft,
  Truck,
  ShieldCheck,
  CreditCard,
  Banknote,
  Clock,
  SlidersHorizontal,
} from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { useTheme } from '../hooks/useTheme';
import { useAuthStore } from '../store/authStore';
import { GRADES } from '../constants/grades';
import { serviceApi } from '../services/serviceApi';
import { formatPrice } from '../utils/format';
import { Spacing, FontSize, FontWeight, Radius, Shadows } from '../constants/theme';

// Default qiymatlar (sozlama yuklanmaguncha yoki bo'sh bo'lsa)
const DEFAULT_GRADE_FEES: Record<string, number> = {
  s_plus: 5,
  s1: 4,
  cpo: 3,
  as_is: 2,
};

export default function ServiceFeesScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const isSuperAdmin = user?.role === 'super_admin';

  const { data } = useQuery({
    queryKey: ['service', 'settings'],
    queryFn: () => serviceApi.getSettings(),
  });
  const settings = data?.settings;

  const gradeFee = (key: string) =>
    settings?.gradeFees?.[key as keyof typeof settings.gradeFees] ??
    DEFAULT_GRADE_FEES[key];
  const deliveryCity = settings?.deliveryCity ?? 20000;
  const deliveryRegion = settings?.deliveryRegion ?? 50000;
  const warrantyText = (g: (typeof GRADES)[number]) => {
    const custom = settings?.warranty?.[g.key as keyof typeof settings.warranty];
    return custom && custom.trim() ? custom : t(`${g.i18nKey}.warranty`);
  };

  const paymentMethods =
    settings?.paymentMethods && settings.paymentMethods.length > 0
      ? settings.paymentMethods.filter((p) => p.enabled)
      : [
          { label: t('serviceFees.paymentCash'), enabled: true },
          { label: t('serviceFees.paymentCard'), enabled: true },
          { label: t('serviceFees.paymentInstallment'), enabled: true },
        ];
  const paymentIcon = (i: number) => {
    if (i === 0) return <Banknote size={18} color={colors.success} />;
    if (i === 1) return <CreditCard size={18} color={colors.info} />;
    return <Clock size={18} color={colors.warning} />;
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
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
            {t('serviceFees.title')}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {t('serviceFees.subtitle')}
          </Text>
        </View>
        {isSuperAdmin && (
          <Pressable
            onPress={() => router.push('/service-settings')}
            hitSlop={12}
            style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <SlidersHorizontal size={19} color={colors.primary} />
          </Pressable>
        )}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Grade fees */}
        <Animated.View
          entering={FadeInDown.duration(300)}
          style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.sm]}
        >
          <SectionHeader
            icon={<ShieldCheck size={20} color={colors.primary} />}
            title={t('serviceFees.gradeFeesTitle')}
            colors={colors}
          />
          {GRADES.map((g) => (
            <View key={g.key} style={[styles.feeRow, { borderTopColor: colors.border }]}>
              <View style={styles.feeGrade}>
                <View style={[styles.feeGradeBadge, { backgroundColor: g.color }]}>
                  <Text style={styles.feeGradeBadgeText}>{g.code}</Text>
                </View>
                <Text style={[styles.feeGradeName, { color: colors.text }]}>
                  {t(`${g.i18nKey}.badge`)}
                </Text>
              </View>
              <Text style={[styles.feeValue, { color: colors.primary }]}>
                {gradeFee(g.key)}%
              </Text>
            </View>
          ))}
        </Animated.View>

        {/* Delivery */}
        <Animated.View
          entering={FadeInDown.delay(80).duration(300)}
          style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.sm]}
        >
          <SectionHeader
            icon={<Truck size={20} color={colors.primary} />}
            title={t('serviceFees.deliveryTitle')}
            colors={colors}
          />
          <View style={[styles.feeRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.deliveryLabel, { color: colors.text }]}>
              {t('serviceFees.deliveryCity')}
            </Text>
            <Text style={[styles.feeValue, { color: colors.primary }]}>
              {formatPrice(deliveryCity)} {t('common.sum')}
            </Text>
          </View>
          <View style={[styles.feeRow, { borderTopColor: colors.border }]}>
            <Text style={[styles.deliveryLabel, { color: colors.text }]}>
              {t('serviceFees.deliveryRegion')}
            </Text>
            <Text style={[styles.feeValue, { color: colors.primary }]}>
              {formatPrice(deliveryRegion)} {t('common.sum')}
            </Text>
          </View>
        </Animated.View>

        {/* Warranty */}
        <Animated.View
          entering={FadeInDown.delay(160).duration(300)}
          style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.sm]}
        >
          <SectionHeader
            icon={<Clock size={20} color={colors.primary} />}
            title={t('serviceFees.warrantyTitle')}
            colors={colors}
          />
          {GRADES.map((g) => (
            <View key={g.key} style={[styles.feeRow, { borderTopColor: colors.border }]}>
              <View style={styles.feeGrade}>
                <View style={[styles.feeGradeBadge, { backgroundColor: g.color }]}>
                  <Text style={styles.feeGradeBadgeText}>{g.code}</Text>
                </View>
              </View>
              <Text style={[styles.warrantyValue, { color: colors.textSecondary }]}>
                {warrantyText(g)}
              </Text>
            </View>
          ))}
        </Animated.View>

        {/* Payment methods */}
        <Animated.View
          entering={FadeInDown.delay(240).duration(300)}
          style={[styles.section, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.sm]}
        >
          <SectionHeader
            icon={<CreditCard size={20} color={colors.primary} />}
            title={t('serviceFees.paymentTitle')}
            colors={colors}
          />
          {paymentMethods.map((p, i) => (
            <View key={i} style={[styles.paymentRow, { borderTopColor: colors.border }]}>
              {paymentIcon(i)}
              <Text style={[styles.paymentLabel, { color: colors.text }]}>{p.label}</Text>
            </View>
          ))}
        </Animated.View>

        <View style={{ height: Spacing['4xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const SectionHeader: React.FC<{
  icon: React.ReactNode;
  title: string;
  colors: any;
}> = ({ icon, title, colors }) => (
  <View style={styles.sectionHeader}>
    <View style={[styles.sectionIconBox, { backgroundColor: colors.primary + '18' }]}>
      {icon}
    </View>
    <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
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
  section: {
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    padding: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  sectionIconBox: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.3,
  },
  feeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
  },
  feeGrade: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  feeGradeBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    minWidth: 44,
    alignItems: 'center',
  },
  feeGradeBadgeText: {
    color: '#FFFFFF',
    fontSize: FontSize.xs,
    fontWeight: FontWeight.heavy,
  },
  feeGradeName: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
  },
  feeValue: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    fontVariant: ['tabular-nums'],
  },
  deliveryLabel: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
  },
  warrantyValue: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    textAlign: 'right',
    flex: 1,
    marginLeft: Spacing.md,
  },
  paymentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
  },
  paymentLabel: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.medium,
  },
});
