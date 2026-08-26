import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  FlatList,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ChevronLeft,
  Search,
  X,
  ShieldCheck,
  ShieldOff,
  Crown,
  Users as UsersIcon,
  EyeOff,
} from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';

import { useTheme } from '../hooks/useTheme';
import { useAuthStore } from '../store/authStore';
import { adminApi } from '../services/adminApi';
import { User } from '../services/types';
import { Loader } from '../components/ui/Loader';
import { Button } from '../components/ui/Button';
import {
  Spacing,
  FontSize,
  FontWeight,
  Radius,
  Shadows,
} from '../constants/theme';

export default function UsersAdminScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const currentUser = useAuthStore((s) => s.user);
  const queryClient = useQueryClient();

  const isSuperAdmin = currentUser?.role === 'super_admin';

  const [search, setSearch] = useState('');

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['manage', 'users', search],
    queryFn: () => adminApi.getUsers({ search: search.trim() || undefined, limit: 50 }),
    enabled: isSuperAdmin,
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role }: { id: string; role: 'user' | 'admin' }) =>
      adminApi.changeUserRole(id, role),
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      queryClient.invalidateQueries({ queryKey: ['manage', 'users'] });
    },
    onError: (e: any) => Alert.alert(t('common.error'), e?.message || t('errors.unknown')),
  });

  const users = data?.users || [];

  const confirmRoleChange = (u: User, nextRole: 'user' | 'admin') => {
    const msgKey = nextRole === 'admin' ? 'usersAdmin.promoteConfirm' : 'usersAdmin.demoteConfirm';
    Alert.alert(
      nextRole === 'admin' ? t('usersAdmin.promoteTitle') : t('usersAdmin.demoteTitle'),
      t(msgKey, { name: u.name || u.phone }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          onPress: () => roleMutation.mutate({ id: u._id, role: nextRole }),
        },
      ]
    );
  };

  if (!isSuperAdmin) {
    return (
      <SafeAreaView
        edges={['top']}
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <Header title={t('usersAdmin.title')} colors={colors} />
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
      <Header
        title={t('usersAdmin.title')}
        subtitle={t('usersAdmin.subtitle')}
        colors={colors}
      />

      {/* Search */}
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
          placeholder={t('usersAdmin.searchPlaceholder')}
          placeholderTextColor={colors.textMuted}
          style={[styles.searchInput, { color: colors.text }]}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')} hitSlop={8}>
            <X size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      {isLoading ? (
        <Loader fullScreen />
      ) : isError ? (
        <View style={styles.center}>
          <UsersIcon size={48} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t('errors.network')}
          </Text>
          <Button title={t('common.retry')} variant="outline" onPress={() => refetch()} />
        </View>
      ) : users.length === 0 ? (
        <View style={styles.center}>
          <UsersIcon size={48} color={colors.textMuted} />
          <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
            {t('usersAdmin.empty')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => (
            <UserRow
              user={item}
              isSelf={item._id === currentUser?._id}
              busy={roleMutation.isPending}
              onPromote={() => confirmRoleChange(item, 'admin')}
              onDemote={() => confirmRoleChange(item, 'user')}
              colors={colors}
              index={index}
              t={t}
            />
          )}
        />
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

const UserRow: React.FC<{
  user: User;
  isSelf: boolean;
  busy: boolean;
  onPromote: () => void;
  onDemote: () => void;
  colors: any;
  index: number;
  t: (k: string, o?: any) => string;
}> = ({ user, isSelf, busy, onPromote, onDemote, colors, index, t }) => {
  const isSuper = user.role === 'super_admin';
  const isAdmin = user.role === 'admin';

  const roleColor = isSuper
    ? colors.warning
    : isAdmin
    ? colors.primary
    : colors.textMuted;
  const RoleIcon = isSuper ? Crown : isAdmin ? ShieldCheck : UsersIcon;
  const roleLabel = isSuper
    ? t('usersAdmin.roleSuper')
    : isAdmin
    ? t('usersAdmin.roleAdmin')
    : t('usersAdmin.roleUser');

  return (
    <Animated.View
      entering={FadeIn.duration(220).delay(Math.min(index * 25, 300))}
      style={[
        styles.row,
        { backgroundColor: colors.surface, borderColor: colors.border },
        Shadows.sm,
      ]}
    >
      <View style={[styles.avatar, { backgroundColor: roleColor + '18' }]}>
        <RoleIcon size={18} color={roleColor} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={[styles.userName, { color: colors.text }]} numberOfLines={1}>
          {user.name || t('usersAdmin.noName')}
        </Text>
        <Text style={[styles.userPhone, { color: colors.textMuted }]} numberOfLines={1}>
          {user.phone}
        </Text>
        <View style={[styles.roleBadge, { backgroundColor: roleColor + '18' }]}>
          <Text style={[styles.roleBadgeText, { color: roleColor }]}>{roleLabel}</Text>
        </View>
      </View>

      {/* Amallar */}
      {isSuper || isSelf ? (
        <View style={[styles.lockTag]}>
          <Text style={[styles.lockText, { color: colors.textMuted }]}>
            {isSelf ? t('usersAdmin.you') : t('usersAdmin.locked')}
          </Text>
        </View>
      ) : isAdmin ? (
        <Pressable
          disabled={busy}
          onPress={onDemote}
          style={[styles.actionBtn, { borderColor: colors.danger }]}
        >
          <ShieldOff size={15} color={colors.danger} />
          <Text style={[styles.actionText, { color: colors.danger }]}>
            {t('usersAdmin.demote')}
          </Text>
        </Pressable>
      ) : (
        <Pressable
          disabled={busy}
          onPress={onPromote}
          style={[styles.actionBtn, { borderColor: colors.primary }]}
        >
          <ShieldCheck size={15} color={colors.primary} />
          <Text style={[styles.actionText, { color: colors.primary }]}>
            {t('usersAdmin.promote')}
          </Text>
        </Pressable>
      )}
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
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    height: 48,
    borderRadius: Radius.xl,
    borderWidth: 1,
    marginBottom: Spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSize.md,
    padding: 0,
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
    paddingBottom: 40,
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
  avatar: {
    width: 42,
    height: 42,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userName: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    letterSpacing: -0.2,
  },
  userPhone: {
    fontSize: FontSize.sm,
    marginTop: 1,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: Radius.sm,
    marginTop: 5,
  },
  roleBadgeText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  actionText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
  },
  lockTag: {
    paddingHorizontal: Spacing.md,
  },
  lockText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
  },
});
