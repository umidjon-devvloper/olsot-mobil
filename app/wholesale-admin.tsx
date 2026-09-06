import React, { useState } from 'react';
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
  Switch,
  Image,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ChevronLeft,
  Plus,
  Pencil,
  Trash2,
  PackageSearch,
  X,
  EyeOff,
  Users as UsersIcon,
  SlidersHorizontal,
  Trash,
  ImagePlus,
} from 'lucide-react-native';
import Animated, {
  FadeIn,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';

import { useTheme } from '../hooks/useTheme';
import { useAuthStore } from '../store/authStore';
import { wholesaleAdminApi } from '../services/wholesaleApi';
import { uploadApi } from '../services/uploadApi';
import { WholesaleProduct } from '../services/types';
import { Button } from '../components/ui/Button';
import { minPriceUSD } from '../utils/wholesale';
import {
  Spacing,
  FontSize,
  FontWeight,
  Radius,
  Shadows,
} from '../constants/theme';

export default function WholesaleAdminScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const [editorVisible, setEditorVisible] = useState(false);
  const [editing, setEditing] = useState<WholesaleProduct | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['wholesale', 'manage', 'products'],
    queryFn: () => wholesaleAdminApi.getProducts(),
    enabled: isAdmin,
  });

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['wholesale'] });
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => wholesaleAdminApi.deleteProduct(id),
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      invalidateAll();
    },
    onError: (e: any) => Alert.alert(t('common.error'), e?.message || t('errors.unknown')),
  });

  const toggleMutation = useMutation({
    mutationFn: (p: WholesaleProduct) =>
      wholesaleAdminApi.updateProduct(p._id, { isActive: !p.isActive }),
    onSuccess: () => invalidateAll(),
    onError: (e: any) => Alert.alert(t('common.error'), e?.message || t('errors.unknown')),
  });

  const products = data?.products || [];

  const handleDelete = (p: WholesaleProduct) => {
    Alert.alert(t('wsAdmin.deleteTitle'), t('wsAdmin.deleteDesc', { name: p.name }), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('common.delete'),
        style: 'destructive',
        onPress: () => deleteMutation.mutate(p._id),
      },
    ]);
  };

  const openAdd = () => {
    setEditing(null);
    setEditorVisible(true);
  };

  const openEdit = (p: WholesaleProduct) => {
    setEditing(p);
    setEditorVisible(true);
  };

  // Admin bo'lmasa
  if (!isAdmin) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <Header title={t('wsAdmin.title')} colors={colors} />
        <View style={styles.center}>
          <EyeOff size={48} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t('wsAdmin.noAccess')}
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
      <Header
        title={t('wsAdmin.title')}
        subtitle={t('wsAdmin.subtitle')}
        colors={colors}
        right={
          user?.role === 'super_admin' ? (
            <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
              <Pressable
                onPress={() => router.push('/wholesale-settings')}
                hitSlop={10}
                style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <SlidersHorizontal size={19} color={colors.primary} />
              </Pressable>
              <Pressable
                onPress={() => router.push('/users-admin')}
                hitSlop={10}
                style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              >
                <UsersIcon size={19} color={colors.primary} />
              </Pressable>
            </View>
          ) : undefined
        }
      />

      {isLoading ? (
        <View style={styles.listContent}>
          {Array.from({ length: 6 }).map((_, i) => (
            <AdminRowSkeleton key={i} colors={colors} />
          ))}
        </View>
      ) : isError ? (
        <View style={styles.center}>
          <PackageSearch size={48} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t('errors.network')}
          </Text>
          <Button title={t('common.retry')} variant="outline" onPress={() => refetch()} />
        </View>
      ) : products.length === 0 ? (
        <View style={styles.center}>
          <PackageSearch size={48} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t('wsAdmin.empty')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => {
            const subtitle = [item.brand, item.note].filter(Boolean).join(' · ');
            const min = minPriceUSD(item);
            const offerCount = item.offers?.length || 0;
            return (
              <Animated.View
                entering={FadeIn.duration(220).delay(Math.min(index * 25, 300))}
                style={[
                  styles.row,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: item.isActive ? 1 : 0.55,
                  },
                  Shadows.sm,
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.rowName, { color: colors.text }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  {!!subtitle && (
                    <Text style={[styles.rowSub, { color: colors.textMuted }]} numberOfLines={1}>
                      {subtitle}
                    </Text>
                  )}
                  {min != null && (
                    <Text style={[styles.rowPrice, { color: colors.primary }]}>
                      {t('wholesale.from')} ${min}
                      {offerCount > 1 ? `  ·  ${t('wholesale.offersCount', { n: offerCount })}` : ''}
                    </Text>
                  )}
                  {!item.isActive && (
                    <Text style={[styles.inactiveTag, { color: colors.warning }]}>
                      {t('wsAdmin.inactive')}
                    </Text>
                  )}
                </View>

                <View style={styles.rowActions}>
                  <Pressable
                    onPress={() => toggleMutation.mutate(item)}
                    hitSlop={8}
                    style={[styles.iconBtn, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <EyeOff size={17} color={item.isActive ? colors.textMuted : colors.warning} />
                  </Pressable>
                  <Pressable
                    onPress={() => openEdit(item)}
                    hitSlop={8}
                    style={[styles.iconBtn, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <Pencil size={17} color={colors.info} />
                  </Pressable>
                  <Pressable
                    onPress={() => handleDelete(item)}
                    hitSlop={8}
                    style={[styles.iconBtn, { backgroundColor: colors.surfaceMuted }]}
                  >
                    <Trash2 size={17} color={colors.danger} />
                  </Pressable>
                </View>
              </Animated.View>
            );
          }}
        />
      )}

      {/* FAB - qo'shish */}
      {isAdmin && (
        <Pressable
          onPress={openAdd}
          style={[styles.fab, { backgroundColor: colors.primary }, Shadows.lg]}
        >
          <Plus size={26} color="#FFFFFF" />
        </Pressable>
      )}

      <ProductEditor
        visible={editorVisible}
        product={editing}
        onClose={() => setEditorVisible(false)}
        onSaved={() => {
          setEditorVisible(false);
          invalidateAll();
        }}
      />
    </SafeAreaView>
  );
}

const Header: React.FC<{
  title: string;
  subtitle?: string;
  colors: any;
  right?: React.ReactNode;
}> = ({ title, subtitle, colors, right }) => (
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
    {right}
  </View>
);

// ============================================================
// Mahsulot qo'shish / tahrirlash modali
// ============================================================
const ProductEditor: React.FC<{
  visible: boolean;
  product: WholesaleProduct | null;
  onClose: () => void;
  onSaved: () => void;
}> = ({ visible, product, onClose, onSaved }) => {
  const { colors } = useTheme();
  const { t } = useTranslation();

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [note, setNote] = useState('');
  const [image, setImage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [offers, setOffers] = useState<
    { condition: string; variant: string; price: string; extra: string }[]
  >([]);
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (visible) {
      setName(product?.name || '');
      setBrand(product?.brand || '');
      setNote(product?.note || '');
      setImage(product?.image || '');
      setIsActive(product?.isActive ?? true);
      const initial =
        product?.offers && product.offers.length > 0
          ? product.offers.map((o) => ({
              condition: o.condition || '',
              variant: o.variant || '',
              price: String(o.priceUSD),
              extra: o.extraUSD ? String(o.extraUSD) : '',
            }))
          : product?.priceUSD != null
          ? [{ condition: '', variant: product.note || '', price: String(product.priceUSD), extra: '' }]
          : [{ condition: '', variant: '', price: '', extra: '' }];
      setOffers(initial);
    }
  }, [visible, product]);

  const updateOffer = (
    idx: number,
    key: 'condition' | 'variant' | 'price' | 'extra',
    val: string
  ) => {
    setOffers((prev) =>
      prev.map((o, i) =>
        i === idx
          ? { ...o, [key]: key === 'price' || key === 'extra' ? val.replace(/[^0-9.]/g, '') : val }
          : o
      )
    );
  };
  const addOffer = () =>
    setOffers((prev) => [...prev, { condition: '', variant: '', price: '', extra: '' }]);
  const removeOffer = (idx: number) =>
    setOffers((prev) => prev.filter((_, i) => i !== idx));

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(t('common.error'), t('wsAdmin.imagePermission'));
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (res.canceled || !res.assets?.[0]?.uri) return;
    setUploading(true);
    try {
      const { url } = await uploadApi.uploadImage(res.assets[0].uri);
      setImage(url);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e: any) {
      Alert.alert(t('common.error'), e?.message || t('errors.unknown'));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert(t('common.error'), t('wsAdmin.nameRequired'));
      return;
    }
    const cleanOffers = offers
      .map((o) => ({
        condition: o.condition.trim(),
        variant: o.variant.trim(),
        priceUSD: Number(o.price),
        extraUSD: Number(o.extra) || 0,
      }))
      .filter((o) => !Number.isNaN(o.priceUSD) && o.priceUSD > 0);

    if (cleanOffers.length === 0) {
      Alert.alert(t('common.error'), t('wsAdmin.priceRequired'));
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        brand: brand.trim(),
        note: note.trim(),
        image: image.trim(),
        priceUSD: null,
        offers: cleanOffers,
        isActive,
      };
      if (product) {
        await wholesaleAdminApi.updateProduct(product._id, payload);
      } else {
        await wholesaleAdminApi.createProduct(payload);
      }
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSaved();
    } catch (e: any) {
      Alert.alert(t('common.error'), e?.message || t('errors.unknown'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <Pressable style={styles.modalBackdrop} onPress={onClose} />
        <View style={[styles.modalSheet, { backgroundColor: colors.background }]}>
          <View style={styles.modalHandle}>
            <View style={[styles.handleBar, { backgroundColor: colors.border }]} />
          </View>

          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {product ? t('wsAdmin.editTitle') : t('wsAdmin.addTitle')}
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
            {/* Rasm */}
            <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>
              {t('wsAdmin.imageLabel')}
            </Text>
            <Pressable
              onPress={pickImage}
              disabled={uploading}
              style={[styles.imgPicker, { borderColor: colors.border, backgroundColor: colors.surfaceMuted }]}
            >
              {uploading ? (
                <ActivityIndicator color={colors.primary} />
              ) : image ? (
                <Image source={{ uri: image }} style={styles.imgPreview} resizeMode="cover" />
              ) : (
                <View style={styles.imgPlaceholder}>
                  <ImagePlus size={26} color={colors.textMuted} />
                  <Text style={[styles.imgHint, { color: colors.textMuted }]}>
                    {t('wsAdmin.imageAdd')}
                  </Text>
                </View>
              )}
            </Pressable>
            {!!image && !uploading && (
              <Pressable onPress={() => setImage('')} hitSlop={8} style={styles.imgRemove}>
                <Text style={{ color: colors.danger, fontWeight: FontWeight.semibold, fontSize: FontSize.sm }}>
                  {t('wsAdmin.imageRemove')}
                </Text>
              </Pressable>
            )}

            <Field
              label={t('wsAdmin.nameLabel') + ' *'}
              value={name}
              onChangeText={setName}
              placeholder="iPhone 13 Pro"
              colors={colors}
            />
            <Field
              label={t('wsAdmin.brandLabel')}
              value={brand}
              onChangeText={setBrand}
              placeholder="Apple"
              colors={colors}
            />
            <Field
              label={t('wsAdmin.noteLabel')}
              value={note}
              onChangeText={setNote}
              placeholder="256GB / Global"
              colors={colors}
            />

            {/* Kanal narxlari (offers) */}
            <Text style={[styles.fieldLabel, { color: colors.textSecondary, marginTop: Spacing.md }]}>
              {t('wsAdmin.offersLabel')} *
            </Text>
            {offers.map((offer, idx) => (
              <View
                key={idx}
                style={[styles.offerEditor, { borderColor: colors.border, backgroundColor: colors.surface }]}
              >
                <View style={styles.offerEditorHeader}>
                  <Text style={[styles.offerEditorNum, { color: colors.textMuted }]}>
                    #{idx + 1}
                  </Text>
                  {offers.length > 1 && (
                    <Pressable onPress={() => removeOffer(idx)} hitSlop={8}>
                      <Trash size={16} color={colors.danger} />
                    </Pressable>
                  )}
                </View>
                <View style={styles.offerEditorRow}>
                  <TextInput
                    value={offer.condition}
                    onChangeText={(v) => updateOffer(idx, 'condition', v)}
                    placeholder={t('wsAdmin.offerCondition')}
                    placeholderTextColor={colors.textMuted}
                    style={[
                      styles.offerEditorInput,
                      { flex: 1.2, backgroundColor: colors.surfaceMuted, color: colors.text },
                    ]}
                  />
                  <View
                    style={[
                      styles.offerPriceWrap,
                      { backgroundColor: colors.surfaceMuted },
                    ]}
                  >
                    <Text style={{ color: colors.textMuted, fontWeight: FontWeight.bold }}>$</Text>
                    <TextInput
                      value={offer.price}
                      onChangeText={(v) => updateOffer(idx, 'price', v)}
                      placeholder="0"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="number-pad"
                      style={[styles.offerPriceInput, { color: colors.text }]}
                    />
                  </View>
                </View>
                <TextInput
                  value={offer.variant}
                  onChangeText={(v) => updateOffer(idx, 'variant', v)}
                  placeholder={t('wsAdmin.offerVariant')}
                  placeholderTextColor={colors.textMuted}
                  style={[
                    styles.offerEditorInput,
                    { marginTop: Spacing.sm, backgroundColor: colors.surfaceMuted, color: colors.text },
                  ]}
                />
                <View style={[styles.offerExtraRow, { borderTopColor: colors.border }]}>
                  <Text style={[styles.offerExtraLabel, { color: colors.textMuted }]}>
                    {t('wsAdmin.offerExtra')}
                  </Text>
                  <View style={[styles.offerPriceWrap, { backgroundColor: colors.surfaceMuted, width: 110 }]}>
                    <Text style={{ color: colors.textMuted, fontWeight: FontWeight.bold }}>$</Text>
                    <TextInput
                      value={offer.extra}
                      onChangeText={(v) => updateOffer(idx, 'extra', v)}
                      placeholder="0"
                      placeholderTextColor={colors.textMuted}
                      keyboardType="number-pad"
                      style={[styles.offerPriceInput, { color: colors.text }]}
                    />
                  </View>
                </View>
              </View>
            ))}
            <Pressable
              onPress={addOffer}
              style={[styles.addOfferBtn, { borderColor: colors.primary }]}
            >
              <Plus size={16} color={colors.primary} />
              <Text style={[styles.addOfferText, { color: colors.primary }]}>
                {t('wsAdmin.addOffer')}
              </Text>
            </Pressable>

            <View style={[styles.switchRow, { borderColor: colors.border, backgroundColor: colors.surface }]}>
              <Text style={[styles.switchLabel, { color: colors.text }]}>
                {t('wsAdmin.activeLabel')}
              </Text>
              <Switch
                value={isActive}
                onValueChange={setIsActive}
                trackColor={{ true: colors.primary, false: colors.border }}
                thumbColor="#FFFFFF"
              />
            </View>

            <Button
              title={t('common.save')}
              onPress={handleSave}
              loading={saving}
              fullWidth
              style={{ marginTop: Spacing.lg }}
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const Field: React.FC<{
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: any;
  colors: any;
}> = ({ label, value, onChangeText, placeholder, keyboardType, colors }) => (
  <>
    <Text style={[styles.fieldLabel, { color: colors.textSecondary }]}>{label}</Text>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor={colors.textMuted}
      keyboardType={keyboardType}
      style={[
        styles.field,
        { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
      ]}
    />
  </>
);

const AdminRowSkeleton: React.FC<{ colors: any }> = ({ colors }) => {
  const pulse = useSharedValue(0.4);
  React.useEffect(() => {
    pulse.value = withRepeat(withTiming(0.9, { duration: 700 }), -1, true);
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: pulse.value }));
  const bar = (w: any, h: number, mt = 0) => (
    <View style={{ width: w, height: h, borderRadius: 6, marginTop: mt, backgroundColor: colors.surfaceMuted }} />
  );
  return (
    <Animated.View
      style={[styles.row, { backgroundColor: colors.surface, borderColor: colors.border }, style]}
    >
      <View style={{ flex: 1 }}>
        {bar('60%', 15)}
        {bar('45%', 12, 8)}
        {bar('35%', 12, 8)}
      </View>
      <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
        <View style={[styles.iconBtn, { backgroundColor: colors.surfaceMuted }]} />
        <View style={[styles.iconBtn, { backgroundColor: colors.surfaceMuted }]} />
        <View style={[styles.iconBtn, { backgroundColor: colors.surfaceMuted }]} />
      </View>
    </Animated.View>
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
  subtitle: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
    paddingHorizontal: Spacing.xl,
  },
  emptyText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
  },
  listContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: 120,
    gap: Spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderRadius: Radius.xl,
    borderWidth: 1,
    padding: Spacing.lg,
  },
  rowName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.2,
  },
  rowSub: {
    fontSize: FontSize.sm,
    marginTop: 2,
  },
  rowPrice: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
    marginTop: 3,
  },
  inactiveTag: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    marginTop: 3,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fab: {
    position: 'absolute',
    right: Spacing.xl,
    bottom: Platform.OS === 'ios' ? 40 : Spacing.xl,
    width: 58,
    height: 58,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalSheet: {
    borderTopLeftRadius: Radius['3xl'],
    borderTopRightRadius: Radius['3xl'],
    paddingHorizontal: Spacing.xl,
    maxHeight: '90%',
  },
  modalHandle: {
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  handleBar: {
    width: 44,
    height: 5,
    borderRadius: Radius.full,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.4,
  },
  fieldLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  imgPicker: {
    height: 120,
    borderRadius: Radius.xl,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imgPreview: {
    width: '100%',
    height: '100%',
  },
  imgPlaceholder: {
    alignItems: 'center',
    gap: 6,
  },
  imgHint: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  imgRemove: {
    alignSelf: 'flex-start',
    marginTop: Spacing.xs,
    paddingVertical: 4,
  },
  field: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    height: 52,
    fontSize: FontSize.md,
  },
  offerEditor: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginTop: Spacing.sm,
  },
  offerEditorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  offerEditorNum: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  offerEditorRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  offerEditorInput: {
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 44,
    fontSize: FontSize.base,
  },
  offerExtraRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
  },
  offerExtraLabel: {
    flex: 1,
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
  },
  offerPriceWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    height: 44,
    width: 100,
  },
  offerPriceInput: {
    flex: 1,
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
    padding: 0,
    textAlign: 'right',
  },
  addOfferBtn: {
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
  addOfferText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.bold,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    marginTop: Spacing.lg,
  },
  switchLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
});
