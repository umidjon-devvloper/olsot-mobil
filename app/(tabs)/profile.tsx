import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Switch,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import {
  User as UserIcon,
  Languages,
  Moon,
  Sun,
  Smartphone,
  Bell,
  Lock,
  LogOut,
  ChevronRight,
  Trash2,
  Info,
  ArrowRight,
  Award,
  Calculator,
  Wallet,
} from 'lucide-react-native';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';

import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/authStore';
import { useThemeStore } from '../../store/themeStore';
import { authApi } from '../../services/authApi';
import { changeLanguage } from '../../locales';
import { Spacing, FontSize, FontWeight, Radius } from '../../constants/theme';
import { formatPhone } from '../../utils/format';
import { getApiErrorMessage } from '../../utils/apiError';

export default function ProfileScreen() {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { user, logout, updateUser, refreshUser } = useAuthStore();
  const { mode: themeMode, setMode } = useThemeStore();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshUser();
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert(t('auth.logout'), t('auth.logoutConfirm'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('auth.logout'),
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      t('profile.deleteAccount'),
      t('profile.deleteAccountConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            try {
              await authApi.deleteAccount();
              await logout();
            } catch (e: any) {
              Alert.alert(t('common.error'), getApiErrorMessage(e, t));
            }
          },
        },
      ]
    );
  };

  const handleLanguageChange = async (lng: 'uz' | 'ru' | 'en') => {
    Haptics.selectionAsync();
    await changeLanguage(lng);
    if (user) {
      try {
        await authApi.updateProfile({ language: lng });
        updateUser({ language: lng });
      } catch (e) {}
    }
  };

  const handleThemeChange = async (mode: 'light' | 'dark' | 'system') => {
    Haptics.selectionAsync();
    await setMode(mode);
  };

  const handleNotificationToggle = async (
    key: 'newProducts' | 'promotions' | 'adminMessages'
  ) => {
    if (!user) return;
    Haptics.selectionAsync();
    const newSettings = {
      ...user.notificationSettings,
      [key]: !user.notificationSettings[key],
    };
    try {
      await authApi.updateProfile({ notificationSettings: newSettings });
      updateUser({ notificationSettings: newSettings });
    } catch (e) {}
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* User card */}
        {user ? (
          <View style={[styles.userCard, { backgroundColor: colors.surface }]}>
            <View style={styles.avatarContainer}>
              {user?.avatar ? (
                <Image
                  source={{ uri: user.avatar }}
                  style={styles.avatar}
                  contentFit="cover"
                />
              ) : (
                <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primary + '20' }]}>
                  <Text style={[styles.avatarLetter, { color: colors.primary }]}>
                    {(user?.name || user?.phone || '?').charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
            <Text style={[styles.userName, { color: colors.text }]}>
              {user?.name || t('common.empty')}
            </Text>
            <Text style={[styles.userPhone, { color: colors.textMuted }]}>
              {formatPhone(user?.phone || '')}
            </Text>
          </View>
        ) : (
          <View style={[styles.guestCard, { backgroundColor: colors.surface }]}>
            <View style={[styles.guestIconContainer, { backgroundColor: colors.primary + '15' }]}>
              <UserIcon size={48} color={colors.primary} />
            </View>
            <Text style={[styles.guestTitle, { color: colors.text }]}>
              {t('profile.guestTitle')}
            </Text>
            <Text style={[styles.guestSubtitle, { color: colors.textMuted }]}>
              {t('profile.guestSubtitle')}
            </Text>
            <Pressable
              onPress={() => router.push('/(auth)/login')}
              style={[styles.loginButton, { backgroundColor: colors.primary }]}
            >
              <Text style={styles.loginButtonText}>
                {t('profile.loginButton')}
              </Text>
              <ArrowRight size={20} color="#FFFFFF" />
            </Pressable>
            <Pressable
              onPress={() => router.push('/(auth)/register')}
              style={styles.registerButton}
            >
              <Text style={[styles.registerButtonText, { color: colors.primary }]}>
                {t('profile.registerButton')}
              </Text>
            </Pressable>
          </View>
        )}

        {/* Language */}
        <SectionTitle title={t('profile.language')} colors={colors} icon={<Languages size={18} color={colors.text} />} />
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.langGrid}>
            {(['uz', 'ru', 'en'] as const).map((lng) => (
              <Pressable
                key={lng}
                onPress={() => handleLanguageChange(lng)}
                style={[
                  styles.langOption,
                  {
                    backgroundColor:
                      i18n.language === lng ? colors.primary : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.langOptionText,
                    {
                      color:
                        i18n.language === lng ? '#FFFFFF' : colors.text,
                    },
                  ]}
                >
                  {lng === 'uz' ? '🇺🇿 O\'zbek' : lng === 'ru' ? '🇷🇺 Русский' : '🇬🇧 English'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Theme */}
        <SectionTitle title={t('profile.theme')} colors={colors} icon={<Moon size={18} color={colors.text} />} />
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.themeGrid}>
            <ThemeOption
              icon={<Sun size={20} color={themeMode === 'light' ? '#FFFFFF' : colors.text} />}
              label={t('profile.themeLight')}
              isActive={themeMode === 'light'}
              onPress={() => handleThemeChange('light')}
              colors={colors}
            />
            <ThemeOption
              icon={<Moon size={20} color={themeMode === 'dark' ? '#FFFFFF' : colors.text} />}
              label={t('profile.themeDark')}
              isActive={themeMode === 'dark'}
              onPress={() => handleThemeChange('dark')}
              colors={colors}
            />
            <ThemeOption
              icon={<Smartphone size={20} color={themeMode === 'system' ? '#FFFFFF' : colors.text} />}
              label={t('profile.themeSystem')}
              isActive={themeMode === 'system'}
              onPress={() => handleThemeChange('system')}
              colors={colors}
            />
          </View>
        </View>

        {/* Notifications - only for logged in users */}
        {user && (
          <>
            <SectionTitle title={t('profile.notifications')} colors={colors} icon={<Bell size={18} color={colors.text} />} />
            <View style={[styles.card, { backgroundColor: colors.surface }]}>
              <NotifRow
                label={t('profile.notificationsNewProducts')}
                value={user?.notificationSettings.newProducts ?? true}
                onToggle={() => handleNotificationToggle('newProducts')}
                colors={colors}
              />
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <NotifRow
                label={t('profile.notificationsPromotions')}
                value={user?.notificationSettings.promotions ?? true}
                onToggle={() => handleNotificationToggle('promotions')}
                colors={colors}
              />
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <NotifRow
                label={t('profile.notificationsAdmin')}
                value={user?.notificationSettings.adminMessages ?? true}
                onToggle={() => handleNotificationToggle('adminMessages')}
                colors={colors}
              />
            </View>
          </>
        )}

        {/* Info sahifalar */}
        <View style={[styles.card, { backgroundColor: colors.surface, marginTop: Spacing['2xl'] }]}>
          <ActionRow
            icon={<Award size={20} color={colors.primary} />}
            label={t('grades.title')}
            onPress={() => router.push('/grades')}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <ActionRow
            icon={<Calculator size={20} color={colors.primary} />}
            label={t('customs.title')}
            onPress={() => router.push('/customs-calculator')}
            colors={colors}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <ActionRow
            icon={<Wallet size={20} color={colors.primary} />}
            label={t('serviceFees.title')}
            onPress={() => router.push('/service-fees')}
            colors={colors}
          />
        </View>

        {/* Other actions */}
        <View style={[styles.card, { backgroundColor: colors.surface, marginTop: Spacing['2xl'] }]}>
          <ActionRow
            icon={<Info size={20} color={colors.text} />}
            label={t('profile.about')}
            onPress={() => {
              Alert.alert(t('common.appName'), `${t('profile.version')}: 1.0.0`);
            }}
            colors={colors}
          />
          {user && (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <ActionRow
                icon={<LogOut size={20} color={colors.warning} />}
                label={t('auth.logout')}
                onPress={handleLogout}
                colors={colors}
                color={colors.warning}
              />
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <ActionRow
                icon={<Trash2 size={20} color={colors.danger} />}
                label={t('profile.deleteAccount')}
                onPress={handleDeleteAccount}
                colors={colors}
                color={colors.danger}
              />
            </>
          )}
          {!user && (
            <>
              <View style={[styles.divider, { backgroundColor: colors.border }]} />
              <ActionRow
                icon={<ArrowRight size={20} color={colors.primary} />}
                label={t('profile.loginButton')}
                onPress={() => router.push('/(auth)/login')}
                colors={colors}
                color={colors.primary}
              />
            </>
          )}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// Sub-components

const SectionTitle: React.FC<{ title: string; colors: any; icon: React.ReactNode }> = ({
  title,
  colors,
  icon,
}) => (
  <View style={styles.sectionTitleRow}>
    {icon}
    <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>{title}</Text>
  </View>
);

const ThemeOption: React.FC<{
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onPress: () => void;
  colors: any;
}> = ({ icon, label, isActive, onPress, colors }) => (
  <Pressable
    onPress={onPress}
    style={[
      styles.themeOption,
      {
        backgroundColor: isActive ? colors.primary : 'transparent',
      },
    ]}
  >
    {icon}
    <Text
      style={[
        styles.themeOptionText,
        { color: isActive ? '#FFFFFF' : colors.text },
      ]}
    >
      {label}
    </Text>
  </Pressable>
);

const NotifRow: React.FC<{
  label: string;
  value: boolean;
  onToggle: () => void;
  colors: any;
}> = ({ label, value, onToggle, colors }) => (
  <View style={styles.notifRow}>
    <Text style={[styles.notifLabel, { color: colors.text }]}>{label}</Text>
    <Switch
      value={value}
      onValueChange={onToggle}
      trackColor={{ false: colors.borderStrong, true: colors.primary }}
      thumbColor="#FFFFFF"
    />
  </View>
);

const ActionRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  onPress: () => void;
  colors: any;
  color?: string;
}> = ({ icon, label, onPress, colors, color }) => (
  <Pressable onPress={onPress} style={styles.actionRow}>
    {icon}
    <Text style={[styles.actionLabel, { color: color || colors.text }]}>
      {label}
    </Text>
    <ChevronRight size={18} color={colors.textMuted} />
  </Pressable>
);

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
  },
  userCard: {
    alignItems: 'center',
    padding: Spacing['2xl'],
    borderRadius: Radius['2xl'],
    marginBottom: Spacing['2xl'],
  },
  avatarContainer: {
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLetter: {
    fontSize: 40,
    fontWeight: FontWeight.heavy,
  },
  userName: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginBottom: 4,
    letterSpacing: -0.4,
  },
  userPhone: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
  },
  guestCard: {
    alignItems: 'center',
    padding: Spacing['3xl'],
    borderRadius: Radius['2xl'],
    marginBottom: Spacing['2xl'],
  },
  guestIconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.lg,
  },
  guestTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    marginBottom: Spacing.sm,
    letterSpacing: -0.4,
    textAlign: 'center',
  },
  guestSubtitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing['2xl'],
    textAlign: 'center',
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing['2xl'],
    borderRadius: Radius.xl,
    width: '100%',
    marginBottom: Spacing.md,
  },
  loginButtonText: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.bold,
    color: '#FFFFFF',
  },
  registerButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  registerButtonText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    marginTop: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },
  card: {
    borderRadius: Radius.xl,
    padding: Spacing.md,
  },
  langGrid: {
    gap: Spacing.sm,
  },
  langOption: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    borderRadius: Radius.md,
  },
  langOptionText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  themeGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  themeOption: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: Radius.md,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  themeOptionText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
  notifRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
  },
  notifLabel: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    flex: 1,
  },
  divider: {
    height: 1,
    marginHorizontal: Spacing.sm,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.sm,
  },
  actionLabel: {
    flex: 1,
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
});
