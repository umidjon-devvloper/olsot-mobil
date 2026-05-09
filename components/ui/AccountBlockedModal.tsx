import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  Linking,
} from 'react-native';
import { ShieldAlert, MessageCircle, LogOut } from 'lucide-react-native';

import { useAuthStore } from '../../store/authStore';
import { useTheme } from '../../hooks/useTheme';
import { Button } from './Button';
import { Spacing, FontSize, FontWeight, Radius, Shadows } from '../../constants/theme';

const ADMIN_HANDLE = 'Umidjon_developer';
const TELEGRAM_URL = `https://t.me/${ADMIN_HANDLE}`;

export const AccountBlockedModal: React.FC = () => {
  const { colors } = useTheme();
  const blockReason = useAuthStore((s) => s.blockReason);
  const logout = useAuthStore((s) => s.logout);
  const setBlockReason = useAuthStore((s) => s.setBlockReason);

  const visible = blockReason !== null;

  const title =
    blockReason === 'blocked'
      ? 'Hisobingiz bloklangan'
      : 'Hisobingiz faol emas';

  const description =
    blockReason === 'blocked'
      ? "Sizning hisobingiz vaqtincha bloklangan. Tafsilotlar uchun administrator bilan bog'laning."
      : "Sizning hisobingiz hali faollashtirilmagan. Faollashtirish uchun administrator bilan bog'laning.";

  const handleOpenTelegram = async () => {
    const supported = await Linking.canOpenURL(TELEGRAM_URL);
    if (supported) {
      await Linking.openURL(TELEGRAM_URL);
    } else {
      // Telegram o'rnatilmagan bo'lsa — brauzerda ochish
      await Linking.openURL(TELEGRAM_URL);
    }
  };

  const handleLogout = async () => {
    setBlockReason(null);
    await logout();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {}}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
            Shadows.lg,
          ]}
        >
          <View
            style={[styles.iconWrap, { backgroundColor: colors.danger + '1A' }]}
          >
            <ShieldAlert size={36} color={colors.danger} />
          </View>

          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.description, { color: colors.textMuted }]}>
            {description}
          </Text>

          <View
            style={[
              styles.handleBox,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.handleLabel, { color: colors.textMuted }]}>
              Admin
            </Text>
            <Text style={[styles.handleValue, { color: colors.text }]}>
              @{ADMIN_HANDLE}
            </Text>
          </View>

          <Button
            title="Telegram'da yozish"
            onPress={handleOpenTelegram}
            variant="primary"
            size="lg"
            fullWidth
            icon={<MessageCircle size={18} color="#FFFFFF" />}
            style={{ marginTop: Spacing.lg }}
          />

          <Pressable onPress={handleLogout} style={styles.logoutBtn} hitSlop={8}>
            <LogOut size={16} color={colors.textMuted} />
            <Text style={[styles.logoutText, { color: colors.textMuted }]}>
              Chiqish
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  card: {
    borderRadius: Radius['2xl'],
    padding: Spacing.xl,
    borderWidth: 1,
    alignItems: 'center',
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.5,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  description: {
    fontSize: FontSize.sm,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  handleBox: {
    width: '100%',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  handleLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  handleValue: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.3,
  },
  logoutBtn: {
    marginTop: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: Spacing.sm,
  },
  logoutText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
  },
});
