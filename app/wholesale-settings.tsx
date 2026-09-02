import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronLeft, DollarSign, EyeOff, Boxes, Info, Percent, Smartphone, Truck } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { useTheme } from '../hooks/useTheme';
import { useAuthStore } from '../store/authStore';
import { wholesaleApi, wholesaleAdminApi } from '../services/wholesaleApi';
import { Loader } from '../components/ui/Loader';
import { Button } from '../components/ui/Button';
import { Spacing, FontSize, FontWeight, Radius, Shadows } from '../constants/theme';

export default function WholesaleSettingsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const isSuperAdmin = user?.role === 'super_admin';

  const { data, isLoading } = useQuery({
    queryKey: ['wholesale', 'settings'],
    queryFn: () => wholesaleApi.getSettings(),
    enabled: isSuperAdmin,
  });

  const [usdToUzs, setUsdToUzs] = useState('');
  const [minOrderQty, setMinOrderQty] = useState('');
  const [customsPercent, setCustomsPercent] = useState('');
  const [imeiUSD, setImeiUSD] = useState('');
  const [cargoUSD, setCargoUSD] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const s = data?.settings;
    if (s) {
      setUsdToUzs(String(s.usdToUzs));
      setMinOrderQty(String(s.minOrderQty ?? 4));
      setCustomsPercent(String(s.customsPercent ?? 18));
      setImeiUSD(String(s.imeiUSD ?? 14));
      setCargoUSD(String(s.cargoUSD ?? 7));
    }
  }, [data]);

  const num = (v: string) => Number(v.replace(/[^0-9.]/g, '')) || 0;
  const savePayload = {
    usdToUzs: num(usdToUzs),
    minOrderQty: Math.max(1, Math.round(num(minOrderQty))),
    customsPercent: num(customsPercent),
    imeiUSD: num(imeiUSD),
    cargoUSD: num(cargoUSD),
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await wholesaleAdminApi.updateSettings(savePayload);
      queryClient.invalidateQueries({ queryKey: ['wholesale'] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(t('common.success'), t('wsSettings.saved'));
    } catch (e: any) {
      Alert.alert(t('common.error'), e?.message || t('errors.unknown'));
    } finally {
      setSaving(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <Header title={t('wsSettings.title')} colors={colors} />
        <View style={styles.center}>
          <EyeOff size={48} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t('usersAdmin.noAccess')}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <Header title={t('wsSettings.title')} subtitle={t('wsSettings.subtitle')} colors={colors} />

      {isLoading ? (
        <Loader fullScreen />
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            <Animated.View
              entering={FadeInDown.duration(300)}
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
                Shadows.sm,
              ]}
            >
              <Field
                icon={<DollarSign size={18} color={colors.success} />}
                label={t('wsSettings.rate')}
                value={usdToUzs}
                onChangeText={setUsdToUzs}
                suffix={t('common.sum')}
                colors={colors}
              />
              <Field
                icon={<Boxes size={18} color={colors.primary} />}
                label={t('wsSettings.minOrder')}
                value={minOrderQty}
                onChangeText={setMinOrderQty}
                suffix={t('wsSettings.pcs')}
                colors={colors}
                last
              />
            </Animated.View>

            {/* Rastamojka kalkulyatori qiymatlari (alohida standalone kalkulyator) */}
            <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
              {t('wsSettings.calcTitle')}
            </Text>
            <Animated.View
              entering={FadeInDown.duration(300).delay(60)}
              style={[
                styles.card,
                { backgroundColor: colors.surface, borderColor: colors.border },
                Shadows.sm,
              ]}
            >
              <Field
                icon={<Percent size={18} color={colors.primary} />}
                label={t('customs.customsDuty')}
                value={customsPercent}
                onChangeText={setCustomsPercent}
                suffix="%"
                colors={colors}
              />
              <Field
                icon={<Smartphone size={18} color={colors.info} />}
                label={t('customs.imei')}
                value={imeiUSD}
                onChangeText={setImeiUSD}
                prefix="$"
                colors={colors}
              />
              <Field
                icon={<Truck size={18} color={colors.warning} />}
                label={t('customs.cargo')}
                value={cargoUSD}
                onChangeText={setCargoUSD}
                prefix="$"
                colors={colors}
                last
              />
            </Animated.View>

            {/* Izoh: rastamojka har mahsulotga alohida */}
            <Animated.View
              entering={FadeInDown.duration(300).delay(80)}
              style={[
                styles.noteCard,
                { backgroundColor: colors.info + '0D', borderColor: colors.info + '30' },
              ]}
            >
              <Info size={18} color={colors.info} />
              <Text style={[styles.noteText, { color: colors.textSecondary }]}>
                {t('wsSettings.extraNote')}
              </Text>
            </Animated.View>

            <Button
              title={t('common.save')}
              onPress={handleSave}
              loading={saving}
              fullWidth
              style={{ marginTop: Spacing.md }}
            />
            <View style={{ height: Spacing['4xl'] }} />
          </ScrollView>
        </KeyboardAvoidingView>
      )}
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
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {!!subtitle && (
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
      )}
    </View>
  </View>
);

const Field: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  prefix?: string;
  suffix?: string;
  colors: any;
  last?: boolean;
}> = ({ icon, label, value, onChangeText, prefix, suffix, colors, last }) => (
  <View style={[styles.fieldRow, !last && { borderBottomColor: colors.border, borderBottomWidth: 1 }]}>
    <View style={[styles.fieldIcon, { backgroundColor: colors.surfaceMuted }]}>{icon}</View>
    <Text style={[styles.fieldLabel, { color: colors.text }]}>{label}</Text>
    <View style={[styles.fieldInputWrap, { backgroundColor: colors.surfaceMuted }]}>
      {prefix && <Text style={[styles.affix, { color: colors.textMuted }]}>{prefix}</Text>}
      <TextInput
        value={value}
        onChangeText={(v) => onChangeText(v.replace(/[^0-9.]/g, ''))}
        keyboardType="decimal-pad"
        style={[styles.fieldInput, { color: colors.text }]}
        selectTextOnFocus
      />
      {suffix && <Text style={[styles.affix, { color: colors.textMuted }]}>{suffix}</Text>}
    </View>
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
    gap: Spacing.lg,
    padding: Spacing.xl,
  },
  emptyText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
  },
  card: {
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  sectionLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: Spacing.sm,
    marginTop: Spacing.xs,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  fieldIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldLabel: {
    flex: 1,
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
  },
  fieldInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 44,
    minWidth: 140,
  },
  affix: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.semibold,
  },
  fieldInput: {
    flex: 1,
    textAlign: 'right',
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    padding: 0,
    fontVariant: ['tabular-nums'],
  },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  noteText: {
    flex: 1,
    fontSize: FontSize.sm,
    lineHeight: 20,
  },
});
