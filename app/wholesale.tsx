import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  FlatList,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import {
  ChevronLeft,
  Trash2,
  Send,
  ShoppingCart,
  Plus,
  Minus,
  X,
} from 'lucide-react-native';
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { useTheme } from '../hooks/useTheme';
import { useAuthStore } from '../store/authStore';
import { useWholesaleCart } from '../store/wholesaleCartStore';
import { wholesaleApi } from '../services/wholesaleApi';
import { Button } from '../components/ui/Button';
import { formatPrice } from '../utils/format';
import {
  Spacing,
  FontSize,
  FontWeight,
  Radius,
  Shadows,
} from '../constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const SHEET_OFFSET = 700;

export default function WholesaleCartScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);

  const items = useWholesaleCart((s) => s.items);
  const setQuantity = useWholesaleCart((s) => s.setQuantity);
  const removeItem = useWholesaleCart((s) => s.remove);
  const clearCart = useWholesaleCart((s) => s.clear);

  const [submitVisible, setSubmitVisible] = useState(false);

  const lines = useMemo(
    () =>
      Object.entries(items)
        .filter(([, v]) => v.quantity > 0)
        .map(([id, v]) => ({ id, ...v })),
    [items]
  );

  const totalQuantity = lines.reduce((s, l) => s + l.quantity, 0);
  const totalUSD = lines.reduce((s, l) => s + (l.priceUSD || 0) * l.quantity, 0);

  const { data: settingsData } = useQuery({
    queryKey: ['wholesale', 'settings'],
    queryFn: () => wholesaleApi.getSettings(),
  });
  const minOrder = settingsData?.settings?.minOrderQty ?? 1;

  const handleSubmitPress = () => {
    if (lines.length === 0) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (totalQuantity < minOrder) {
      Alert.alert(
        t('wholesale.minOrderTitle'),
        t('wholesale.minOrderDesc', { n: minOrder })
      );
      return;
    }
    if (!user) {
      Alert.alert(
        t('wholesale.authRequiredTitle'),
        t('wholesale.authRequiredDesc'),
        [
          { text: t('common.cancel'), style: 'cancel' },
          { text: t('wholesale.registerCta'), onPress: () => router.push('/(auth)/register') },
        ]
      );
      return;
    }
    setSubmitVisible(true);
  };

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
            {t('wholesale.cartTitle')}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {t('wholesale.subtitle')}
          </Text>
        </View>
        {lines.length > 0 && (
          <Pressable
            onPress={() =>
              Alert.alert(t('wholesale.clearTitle'), t('wholesale.clearDesc'), [
                { text: t('common.cancel'), style: 'cancel' },
                { text: t('common.delete'), style: 'destructive', onPress: () => clearCart() },
              ])
            }
            hitSlop={12}
            style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Trash2 size={19} color={colors.danger} />
          </Pressable>
        )}
      </View>

      {lines.length === 0 ? (
        <View style={styles.empty}>
          <View style={[styles.emptyIcon, { backgroundColor: colors.primary + '15' }]}>
            <ShoppingCart size={40} color={colors.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            {t('wholesale.cartEmpty')}
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
            {t('wholesale.cartEmptyDesc')}
          </Text>
          <Button
            title={t('wholesale.browse')}
            onPress={() => router.replace('/(tabs)/categories')}
            style={{ paddingHorizontal: Spacing['3xl'] }}
          />
        </View>
      ) : (
        <>
          <FlatList
            data={lines}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            renderItem={({ item, index }) => {
              const meta = [item.condition, item.variant].filter(Boolean).join(' · ');
              const lineTotal = (item.priceUSD || 0) * item.quantity;
              return (
                <Animated.View
                  entering={FadeInDown.duration(220).delay(Math.min(index * 30, 300))}
                  style={[
                    styles.row,
                    { backgroundColor: colors.surface, borderColor: colors.border },
                    Shadows.sm,
                  ]}
                >
                  <View style={styles.rowTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.rowName, { color: colors.text }]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      {!!meta && (
                        <Text style={[styles.rowMeta, { color: colors.textMuted }]} numberOfLines={1}>
                          {meta}
                        </Text>
                      )}
                      {item.priceUSD != null && (
                        <Text style={[styles.rowPrice, { color: colors.primary }]}>
                          ${item.priceUSD} × {item.quantity} = ${formatPrice(lineTotal)}
                        </Text>
                      )}
                    </View>
                    <Pressable onPress={() => removeItem(item.id)} hitSlop={8} style={styles.removeBtn}>
                      <X size={18} color={colors.textMuted} />
                    </Pressable>
                  </View>

                  <View style={styles.stepper}>
                    <Pressable
                      onPress={() => {
                        Haptics.selectionAsync();
                        setQuantity(item.id, Math.max(1, item.quantity - 1));
                      }}
                      style={[styles.stepBtn, { backgroundColor: colors.surfaceMuted }]}
                    >
                      <Minus size={16} color={colors.text} />
                    </Pressable>
                    <TextInput
                      value={String(item.quantity)}
                      onChangeText={(txt) => {
                        const n = parseInt(txt.replace(/[^0-9]/g, ''), 10);
                        setQuantity(item.id, Number.isNaN(n) ? 1 : Math.max(1, n));
                      }}
                      keyboardType="number-pad"
                      style={[styles.qtyInput, { color: colors.text }]}
                      selectTextOnFocus
                    />
                    <Pressable
                      onPress={() => {
                        Haptics.selectionAsync();
                        setQuantity(item.id, item.quantity + 1);
                      }}
                      style={[styles.stepBtn, { backgroundColor: colors.primary }]}
                    >
                      <Plus size={16} color="#FFFFFF" />
                    </Pressable>
                  </View>
                </Animated.View>
              );
            }}
          />

          {/* Bottom summary + submit */}
          <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.bottomCount, { color: colors.text }]}>
                {t('wholesale.itemsSelected', { n: lines.length })}
              </Text>
              {totalQuantity < minOrder ? (
                <Text style={[styles.bottomTotal, { color: colors.warning }]}>
                  {t('wholesale.minOrderHint', { n: minOrder })}
                </Text>
              ) : (
                <Text style={[styles.bottomTotal, { color: colors.textMuted }]}>
                  {t('wholesale.totalUnits', { n: totalQuantity })}
                  {totalUSD > 0 ? `  ·  ~$${formatPrice(totalUSD)}` : ''}
                </Text>
              )}
            </View>
            <Button
              title={t('wholesale.submit')}
              icon={<Send size={18} color="#FFFFFF" />}
              onPress={handleSubmitPress}
              style={{ paddingHorizontal: Spacing.xl }}
            />
          </View>
        </>
      )}

      <SubmitModal
        visible={submitVisible}
        onClose={() => setSubmitVisible(false)}
        lines={lines}
        onSuccess={() => {
          setSubmitVisible(false);
          clearCart();
        }}
      />
    </SafeAreaView>
  );
}

// ============================================================
// Yuborish modali
// ============================================================
const SubmitModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  lines: any[];
  onSuccess: () => void;
}> = ({ visible, onClose, lines, onSuccess }) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);

  const [phone, setPhone] = useState('');
  const [shopName, setShopName] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Ochilish/yopilish animatsiyasi: overlay fade, sheet slide
  const [mounted, setMounted] = useState(false);
  const backdrop = useSharedValue(0);
  const translateY = useSharedValue(SHEET_OFFSET);

  React.useEffect(() => {
    if (visible) {
      setMounted(true);
      backdrop.value = withTiming(1, { duration: 250 });
      translateY.value = withTiming(0, { duration: 320 });
    } else if (mounted) {
      backdrop.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(SHEET_OFFSET, { duration: 260 }, (fin) => {
        if (fin) runOnJS(setMounted)(false);
      });
    }
  }, [visible]);

  const backdropStyle = useAnimatedStyle(() => ({ opacity: backdrop.value }));
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  React.useEffect(() => {
    if (visible) {
      setPhone(user?.phone || '');
      setShopName(user?.name || '');
      setNote('');
    }
  }, [visible, user]);

  const totalQuantity = lines.reduce((s, l) => s + l.quantity, 0);

  const handleSubmit = async () => {
    const trimmedPhone = phone.trim();
    if (!trimmedPhone) {
      Alert.alert(t('common.error'), t('wholesale.phoneRequired'));
      return;
    }
    if (lines.length === 0) return;

    setSubmitting(true);
    try {
      await wholesaleApi.createOrder({
        phone: trimmedPhone,
        shopName: shopName.trim(),
        note: note.trim(),
        items: lines.map((l) => ({
          product: l.id,
          name: l.name,
          condition: l.condition,
          variant: l.variant,
          priceUSD: l.priceUSD,
          quantity: l.quantity,
        })),
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(t('wholesale.successTitle'), t('wholesale.successDesc'));
      onSuccess();
    } catch (e: any) {
      Alert.alert(t('common.error'), e?.message || t('errors.unknown'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <AnimatedPressable
          style={[styles.modalBackdrop, backdropStyle]}
          onPress={onClose}
        />
        <Animated.View
          style={[styles.modalSheet, sheetStyle, { backgroundColor: colors.background }]}
        >
          <View style={styles.modalHandle}>
            <View style={[styles.handleBar, { backgroundColor: colors.border }]} />
          </View>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {t('wholesale.submitTitle')}
            </Text>
            <Pressable onPress={onClose} hitSlop={10}>
              <X size={22} color={colors.textMuted} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: Spacing.xl }}
          >
            <View style={[styles.summaryBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              {lines.map((l, i) => (
                <View
                  key={l.id}
                  style={[styles.summaryRow, i > 0 && { borderTopColor: colors.border, borderTopWidth: 1 }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.summaryName, { color: colors.text }]} numberOfLines={1}>
                      {l.name}
                    </Text>
                    {(l.variant || l.condition) && (
                      <Text style={[styles.summaryMeta, { color: colors.textMuted }]} numberOfLines={1}>
                        {[l.condition, l.variant].filter(Boolean).join(' · ')}
                      </Text>
                    )}
                  </View>
                  <Text style={[styles.summaryQty, { color: colors.primary }]}>
                    {t('wholesale.unitsShort', { n: l.quantity })}
                  </Text>
                </View>
              ))}
              <View style={[styles.summaryTotal, { borderTopColor: colors.border }]}>
                <Text style={[styles.summaryTotalLabel, { color: colors.textSecondary }]}>
                  {t('wholesale.total')}
                </Text>
                <Text style={[styles.summaryTotalValue, { color: colors.text }]}>
                  {t('wholesale.unitsShort', { n: totalQuantity })}
                </Text>
              </View>
            </View>

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              {t('wholesale.phoneLabel')} *
            </Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="+998 90 123 45 67"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
              style={[styles.field, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            />

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              {t('wholesale.shopLabel')}
            </Text>
            <TextInput
              value={shopName}
              onChangeText={setShopName}
              placeholder={t('wholesale.shopPlaceholder')}
              placeholderTextColor={colors.textMuted}
              style={[styles.field, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            />

            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              {t('wholesale.noteLabel')}
            </Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder={t('wholesale.notePlaceholder')}
              placeholderTextColor={colors.textMuted}
              multiline
              style={[styles.field, styles.fieldMultiline, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }]}
            />

            <Button
              title={t('wholesale.submit')}
              icon={<Send size={18} color="#FFFFFF" />}
              onPress={handleSubmit}
              loading={submitting}
              fullWidth
              style={{ marginTop: Spacing.lg }}
            />
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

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
  subtitle: { fontSize: FontSize.sm, marginTop: 2 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  emptyIcon: {
    width: 88,
    height: 88,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  emptyTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.heavy, letterSpacing: -0.4 },
  emptyDesc: { fontSize: FontSize.md, textAlign: 'center', marginBottom: Spacing.lg },
  listContent: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: 130,
    gap: Spacing.md,
  },
  row: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  rowName: { fontSize: FontSize.md, fontWeight: FontWeight.bold, letterSpacing: -0.2 },
  rowMeta: { fontSize: FontSize.sm, marginTop: 2 },
  rowPrice: { fontSize: FontSize.sm, fontWeight: FontWeight.bold, marginTop: 4, fontVariant: ['tabular-nums'] },
  removeBtn: { padding: 2 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  stepBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyInput: {
    minWidth: 48,
    textAlign: 'center',
    fontSize: FontSize.lg,
    fontWeight: FontWeight.heavy,
    padding: 0,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Platform.OS === 'ios' ? 28 : Spacing.lg,
    borderTopWidth: 1,
  },
  bottomCount: { fontSize: FontSize.md, fontWeight: FontWeight.bold },
  bottomTotal: { fontSize: FontSize.sm, marginTop: 1 },
  // Modal
  modalOverlay: { flex: 1, justifyContent: 'flex-end' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalSheet: {
    borderTopLeftRadius: Radius['3xl'],
    borderTopRightRadius: Radius['3xl'],
    paddingHorizontal: Spacing.xl,
    maxHeight: '88%',
  },
  modalHandle: { alignItems: 'center', paddingVertical: Spacing.md },
  handleBar: { width: 44, height: 5, borderRadius: Radius.full },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  modalTitle: { fontSize: FontSize.xl, fontWeight: FontWeight.heavy, letterSpacing: -0.4 },
  summaryBox: {
    borderRadius: Radius.xl,
    borderWidth: 1,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  summaryName: { fontSize: FontSize.base, fontWeight: FontWeight.medium },
  summaryMeta: { fontSize: FontSize.xs, marginTop: 2 },
  summaryQty: { fontSize: FontSize.base, fontWeight: FontWeight.bold },
  summaryTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
  },
  summaryTotalLabel: { fontSize: FontSize.sm, fontWeight: FontWeight.semibold },
  summaryTotalValue: { fontSize: FontSize.md, fontWeight: FontWeight.heavy },
  fieldLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  field: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    height: 52,
    fontSize: FontSize.md,
  },
  fieldMultiline: { height: 88, paddingTop: Spacing.md, textAlignVertical: 'top' },
});
