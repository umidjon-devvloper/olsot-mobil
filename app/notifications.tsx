import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useQuery } from "@tanstack/react-query";
import { Bell, Package, Megaphone, MessageSquare, ChevronLeft } from "lucide-react-native";
import { router } from "expo-router";
import Animated, { FadeIn } from "react-native-reanimated";

import { useTheme } from "../hooks/useTheme";
import { notificationApi } from "../services/marketplaceApi";
import { Loader } from "../components/ui/Loader";
import { EmptyState } from "../components/ui/EmptyState";
import { Spacing, FontSize, FontWeight, Radius } from "../constants/theme";

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [refreshing, setRefreshing] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => notificationApi.getNotifications(),
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const notifications = data?.notifications || [];

  const getIcon = (type: string) => {
    switch (type) {
      case "new_product":
        return <Package size={20} color={colors.primary} />;
      case "promotion":
        return <Megaphone size={20} color={colors.warning} />;
      case "admin_message":
        return <MessageSquare size={20} color={colors.info} />;
      default:
        return <Bell size={20} color={colors.text} />;
    }
  };

  const renderNotification = ({ item, index }: any) => (
    <Animated.View entering={FadeIn.delay(index * 50)}>
      <Pressable
        style={[
          styles.notificationCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <View
          style={[styles.iconContainer, { backgroundColor: colors.background }]}
        >
          {getIcon(item.type)}
        </View>
        <View style={styles.content}>
          <Text
            style={[styles.notificationTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {item.title?.uz || item.title}
          </Text>
          <Text
            style={[styles.notificationBody, { color: colors.textSecondary }]}
            numberOfLines={3}
          >
            {item.body?.uz || item.body}
          </Text>
          {item.sentAt && (
            <Text style={[styles.time, { color: colors.textMuted }]}>
              {new Date(item.sentAt).toLocaleDateString()}
            </Text>
          )}
        </View>
      </Pressable>
    </Animated.View>
  );

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/(tabs)"))}
          hitSlop={12}
          style={[styles.backBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <ChevronLeft size={22} color={colors.text} />
        </Pressable>
        <Text style={[styles.title, { color: colors.text }]}>
          {t("notifications.title")}
        </Text>
      </View>

      {isLoading ? (
        <Loader fullScreen />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<Bell size={40} color={colors.textMuted} />}
          title={t("notifications.empty")}
          description={t("notifications.emptyDesc")}
        />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item._id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          renderItem={renderNotification}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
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
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: FontSize["2xl"],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.6,
  },
  list: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: 120,
    gap: Spacing.md,
  },
  notificationCard: {
    flexDirection: "row",
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    borderWidth: 1,
    gap: Spacing.md,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: Radius.lg,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  notificationTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    lineHeight: 20,
  },
  notificationBody: {
    fontSize: FontSize.sm,
    lineHeight: 18,
  },
  time: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    marginTop: 4,
  },
});
