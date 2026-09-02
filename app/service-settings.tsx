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
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ChevronLeft,
  ShieldCheck,
  Truck,
  Clock,
  CreditCard,
  Plus,
  Trash,
  EyeOff,
} from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { useTheme } from '../hooks/useTheme';
import { useAuthStore } from '../store/authStore';
import { GRADES } from '../constants/grades';
import { serviceApi } from '../services/serviceApi';
import { Loader } from '../components/ui/Loader';
import { Button } from '../components/ui/Button';
import { Spacing, FontSize, FontWeight, Radius, Shadows } from '../constants/theme';

type GradeKey = 's_plus' | 's1' | 'cpo' | 'as_is';

export default function ServiceSettingsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();
  const isSuperAdmin = user?.role === 'super_admin';

  const { data, isLoading } = useQuery({
    queryKey: ['service', 'settings'],
    queryFn: () => serviceApi.getSettings(),
    enabled: isSuperAdmin,
  });

  const [gradeFees, setGradeFees] = useState<Record<GradeKey, string>>({
    s_plus: '',
    s1: '',
    cpo: '',
    as_is: '',
  });
  const [deliveryCity, setDeliveryCity] = useState('');
  const [deliveryRegion, setDeliveryRegion] = useState('');
  const [warranty, setWarranty] = useState<Record<GradeKey, string>>({
    s_plus: '',
    s1: '',
    cpo: '',
    as_is: '',
  });
  const [payments, setPayments] = useState<{ label: string; enabled: boolean }[]>([]);
  const [gradeTexts, setGradeTexts] = useState<
    Record<GradeKey, { badge: string; description: string; condition: string; audience: string }>
  >({
    s_plus: { badge: '', description: '', condition: '', audience: '' },
    s1: { badge: '', description: '', condition: '', audience: '' },
    cpo: { badge: '', description: '', condition: '', audience: '' },
    as_is: { badge: '', description: '', condition: '', audience: '' },
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const s = data?.settings;
    if (!s) return;
    setGradeFees({
      s_plus: String(s.gradeFees.s_plus),
      s1: String(s.gradeFees.s1),
      cpo: String(s.gradeFees.cpo),
      as_is: String(s.gradeFees.as_is),
    });
    setDeliveryCity(String(s.deliveryCity));
    setDeliveryRegion(String(s.deliveryRegion));
    setWarranty({
      s_plus: s.warranty.s_plus || '',
      s1: s.warranty.s1 || '',
      cpo: s.warranty.cpo || '',
      as_is: s.warranty.as_is || '',
    });
    setPayments(
      s.paymentMethods.length > 0
        ? s.paymentMethods.map((p) => ({ label: p.label, enabled: p.enabled }))
        : []
    );
    const gt = s.gradeTexts || {};
    const pick = (k: GradeKey) => ({
      badge: gt[k]?.badge || '',
      description: gt[k]?.description || '',
      condition: gt[k]?.condition || '',
      audience: gt[k]?.audience || '',
    });
    setGradeTexts({
      s_plus: pick('s_plus'),
      s1: pick('s1'),
      cpo: pick('cpo'),
      as_is: pick('as_is'),
    });
  }, [data]);

  const num = (v: string) => Number(v.replace(/[^0-9.]/g, '')) || 0;

  const handleSave = async () => {
    setSaving(true);
    try {
      await serviceApi.updateSettings({
        gradeFees: {
          s_plus: num(gradeFees.s_plus),
          s1: num(gradeFees.s1),
          cpo: num(gradeFees.cpo),
          as_is: num(gradeFees.as_is),
        },
        deliveryCity: num(deliveryCity),
        deliveryRegion: num(deliveryRegion),
        warranty,
        paymentMethods: payments.filter((p) => p.label.trim()),
        gradeTexts,
      });
      queryClient.invalidateQueries({ queryKey: ['service', 'settings'] });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(t('common.success'), t('svcSettings.saved'));
    } catch (e: any) {
      Alert.alert(t('common.error'), e?.message || t('errors.unknown'));
    } finally {
      setSaving(false);
    }
  };

  if (!isSuperAdmin) {
    return (
      <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title={t('svcSettings.title')} colors={colors} />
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
    <SafeAreaView edges={['top']} style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title={t('svcSettings.title')} subtitle={t('svcSettings.subtitle')} colors={colors} />

      {isLoading ? (
        <Loader fullScreen />
      ) : (
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollContent}
          >
            {/* Grade fees */}
            <Card colors={colors} icon={<ShieldCheck size={20} color={colors.primary} />} title={t('serviceFees.gradeFeesTitle')} delay={0}>
              {GRADES.map((g) => (
                <View key={g.key} style={[styles.editRow, { borderTopColor: colors.border }]}>
                  <View style={[styles.badge, { backgroundColor: g.color }]}>
                    <Text style={styles.badgeText}>{g.code}</Text>
                  </View>
                  <View style={[styles.inlineInputWrap, { backgroundColor: colors.surfaceMuted }]}>
                    <TextInput
                      value={gradeFees[g.key as GradeKey]}
                      onChangeText={(v) =>
                        setGradeFees((p) => ({ ...p, [g.key]: v.replace(/[^0-9.]/g, '') }))
                      }
                      keyboardType="decimal-pad"
                      style={[styles.inlineInput, { color: colors.text }]}
                      selectTextOnFocus
                    />
                    <Text style={[styles.affix, { color: colors.textMuted }]}>$</Text>
                  </View>
                </View>
              ))}
            </Card>

            {/* Delivery */}
            <Card colors={colors} icon={<Truck size={20} color={colors.primary} />} title={t('serviceFees.deliveryTitle')} delay={60}>
              <MoneyRow
                label={t('serviceFees.deliveryCity')}
                value={deliveryCity}
                onChangeText={setDeliveryCity}
                colors={colors}
                sum={t('common.sum')}
              />
              <MoneyRow
                label={t('serviceFees.deliveryRegion')}
                value={deliveryRegion}
                onChangeText={setDeliveryRegion}
                colors={colors}
                sum={t('common.sum')}
              />
            </Card>

            {/* Warranty */}
            <Card colors={colors} icon={<Clock size={20} color={colors.primary} />} title={t('serviceFees.warrantyTitle')} delay={120}>
              {GRADES.map((g) => (
                <View key={g.key} style={styles.warrantyBlock}>
                  <View style={[styles.badge, { backgroundColor: g.color, marginBottom: Spacing.sm }]}>
                    <Text style={styles.badgeText}>{g.code}</Text>
                  </View>
                  <TextInput
                    value={warranty[g.key as GradeKey]}
                    onChangeText={(v) => setWarranty((p) => ({ ...p, [g.key]: v }))}
                    placeholder={t(`${g.i18nKey}.warranty`)}
                    placeholderTextColor={colors.textMuted}
                    style={[styles.textField, { backgroundColor: colors.surfaceMuted, color: colors.text }]}
                  />
                </View>
              ))}
              <Text style={[styles.hint, { color: colors.textMuted }]}>
                {t('svcSettings.warrantyHint')}
              </Text>
            </Card>

            {/* Payment methods */}
            <Card colors={colors} icon={<CreditCard size={20} color={colors.primary} />} title={t('serviceFees.paymentTitle')} delay={180}>
              {payments.map((p, idx) => (
                <View key={idx} style={[styles.payRow, { borderTopColor: colors.border }]}>
                  <TextInput
                    value={p.label}
                    onChangeText={(v) =>
                      setPayments((prev) => prev.map((x, i) => (i === idx ? { ...x, label: v } : x)))
                    }
                    placeholder={t('svcSettings.paymentLabel')}
                    placeholderTextColor={colors.textMuted}
                    style={[styles.payInput, { backgroundColor: colors.surfaceMuted, color: colors.text }]}
                  />
                  <Switch
                    value={p.enabled}
                    onValueChange={(val) =>
                      setPayments((prev) => prev.map((x, i) => (i === idx ? { ...x, enabled: val } : x)))
                    }
                    trackColor={{ true: colors.primary, false: colors.border }}
                    thumbColor="#FFFFFF"
                  />
                  <Pressable
                    onPress={() => setPayments((prev) => prev.filter((_, i) => i !== idx))}
                    hitSlop={8}
                  >
                    <Trash size={18} color={colors.danger} />
                  </Pressable>
                </View>
              ))}
              <Pressable
                onPress={() => setPayments((prev) => [...prev, { label: '', enabled: true }])}
                style={[styles.addBtn, { borderColor: colors.primary }]}
              >
                <Plus size={16} color={colors.primary} />
                <Text style={[styles.addText, { color: colors.primary }]}>
                  {t('svcSettings.addPayment')}
                </Text>
              </Pressable>
            </Card>

            {/* Grad tavsiflari — matnlarni admin tahrirlaydi */}
            <Card colors={colors} icon={<ShieldCheck size={20} color={colors.primary} />} title={t('svcSettings.gradeTextsTitle')} delay={220}>
              {GRADES.map((g) => (
                <View key={g.key} style={styles.warrantyBlock}>
                  <View style={[styles.badge, { backgroundColor: g.color, marginBottom: Spacing.sm }]}>
                    <Text style={styles.badgeText}>{g.code}</Text>
                  </View>
                  {(
                    [
                      ['badge', 'fBadge'],
                      ['description', 'fDesc'],
                      ['condition', 'fCond'],
                      ['audience', 'fAud'],
                    ] as const
                  ).map(([field, labelKey]) => (
                    <View key={field} style={{ marginBottom: Spacing.sm }}>
                      <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
                        {t(`svcSettings.${labelKey}`)}
                      </Text>
                      <TextInput
                        value={gradeTexts[g.key as GradeKey][field]}
                        onChangeText={(v) =>
                          setGradeTexts((p) => ({
                            ...p,
                            [g.key]: { ...p[g.key as GradeKey], [field]: v },
                          }))
                        }
                        placeholder={t(`${g.i18nKey}.${field}`)}
                        placeholderTextColor={colors.textMuted}
                        multiline={field !== 'badge'}
                        style={[
                          styles.textField,
                          { backgroundColor: colors.surfaceMuted, color: colors.text },
                          field !== 'badge' && { minHeight: 60, textAlignVertical: 'top' },
                        ]}
                      />
                    </View>
                  ))}
                </View>
              ))}
              <Text style={[styles.hint, { color: colors.textMuted }]}>
                {t('svcSettings.gradeTextsHint')}
              </Text>
            </Card>

            <Button title={t('common.save')} onPress={handleSave} loading={saving} fullWidth />
            <View style={{ height: Spacing['4xl'] }} />
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

const Header: React.FC<{ title: string; subtitle?: string; colors: any }> = ({ title, subtitle, colors }) => (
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
      {!!subtitle && <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>}
    </View>
  </View>
);

const Card: React.FC<{
  colors: any;
  icon: React.ReactNode;
  title: string;
  delay: number;
  children: React.ReactNode;
}> = ({ colors, icon, title, delay, children }) => (
  <Animated.View
    entering={FadeInDown.duration(300).delay(delay)}
    style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, Shadows.sm]}
  >
    <View style={styles.cardHeader}>
      <View style={[styles.cardIcon, { backgroundColor: colors.primary + '18' }]}>{icon}</View>
      <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text>
    </View>
    {children}
  </Animated.View>
);

const MoneyRow: React.FC<{
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  colors: any;
  sum: string;
}> = ({ label, value, onChangeText, colors, sum }) => (
  <View style={[styles.editRow, { borderTopColor: colors.border }]}>
    <Text style={[styles.moneyLabel, { color: colors.text }]}>{label}</Text>
    <View style={[styles.inlineInputWrap, { backgroundColor: colors.surfaceMuted, minWidth: 140 }]}>
      <TextInput
        value={value}
        onChangeText={(v) => onChangeText(v.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        style={[styles.inlineInput, { color: colors.text }]}
        selectTextOnFocus
      />
      <Text style={[styles.affix, { color: colors.textMuted }]}>{sum}</Text>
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
  title: { fontSize: FontSize['2xl'], fontWeight: FontWeight.heavy, letterSpacing: -0.5 },
  subtitle: { fontSize: FontSize.sm, marginTop: 2 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg, padding: Spacing.xl },
  emptyText: { fontSize: FontSize.md, fontWeight: FontWeight.medium, textAlign: 'center' },
  scrollContent: { paddingHorizontal: Spacing.xl, paddingTop: Spacing.sm },
  card: {
    borderRadius: Radius['2xl'],
    borderWidth: 1,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  cardIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: FontSize.md, fontWeight: FontWeight.bold, letterSpacing: -0.3 },
  editRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
    gap: Spacing.md,
  },
  badge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    minWidth: 48,
    alignItems: 'center',
  },
  badgeText: { color: '#FFFFFF', fontSize: FontSize.xs, fontWeight: FontWeight.heavy },
  inlineInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 44,
    minWidth: 90,
  },
  inlineInput: {
    flex: 1,
    textAlign: 'right',
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    padding: 0,
    fontVariant: ['tabular-nums'],
  },
  affix: { fontSize: FontSize.base, fontWeight: FontWeight.semibold },
  moneyLabel: { flex: 1, fontSize: FontSize.base, fontWeight: FontWeight.medium },
  warrantyBlock: { paddingTop: Spacing.md },
  textField: {
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 46,
    fontSize: FontSize.base,
  },
  hint: { fontSize: FontSize.xs, marginTop: Spacing.md, lineHeight: 18 },
  fieldLabel: { fontSize: FontSize.xs, fontWeight: FontWeight.semibold, marginBottom: 4, textTransform: 'uppercase', letterSpacing: 0.3 },
  payRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
  },
  payInput: {
    flex: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 44,
    fontSize: FontSize.base,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    marginTop: Spacing.md,
  },
  addText: { fontSize: FontSize.sm, fontWeight: FontWeight.bold },
});
