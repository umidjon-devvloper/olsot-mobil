import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTranslation } from "react-i18next";
import { useFocusEffect, useRouter } from "expo-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Heart, Trash2 } from "lucide-react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { useTheme } from "../../hooks/useTheme";
import { useToggleFavorite } from "../../hooks/useToggleFavorite";
import { favoriteApi } from "../../services/marketplaceApi";
import { ProductCard } from "../../components/product/ProductCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { Loader } from "../../components/ui/Loader";
import { Button } from "../../components/ui/Button";
import { Spacing, FontSize, FontWeight, Radius } from "../../constants/theme";

export default function FavoritesScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  const toggleFavorite = useToggleFavorite();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["favorites"],
    queryFn: () => favoriteApi.getFavorites(),
  });
  // Tab focusga qaytganda yangilash
  useFocusEffect(
    useCallback(() => {
      refetch();
    }, [refetch]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleToggle = (productId: string) => {
    toggleFavorite.mutate(productId);
  };

  const handleClearAll = () => {
    Alert.alert(t("favorites.clearAll"), t("favorites.clearConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: async () => {
          try {
            await favoriteApi.clearAll();
            refetch();
            queryClient.invalidateQueries({ queryKey: ["products"] });
          } catch (e) {}
        },
      },
    ]);
  };

  const products = data?.products || [];

  return (
    <SafeAreaView
      edges={["top"]}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t("favorites.title")}
        </Text>
        {products.length > 0 && (
          <Pressable
            onPress={handleClearAll}
            style={[styles.clearBtn, { backgroundColor: colors.surface }]}
            hitSlop={8}
          >
            <Trash2 size={18} color={colors.danger} />
          </Pressable>
        )}
      </View>

      {isLoading ? (
        <Loader fullScreen />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Heart size={40} color={colors.textMuted} />}
          title={t("favorites.empty")}
          description={t("favorites.emptyDesc")}
          action={
            <Button
              title={t("favorites.explore")}
              onPress={() => router.push("/(tabs)/categories")}
              variant="primary"
              size="md"
            />
          }
        />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id}
          numColumns={2}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          columnWrapperStyle={styles.row}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
            />
          }
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeIn.delay(index * 30)}>
              <ProductCard
                product={{ ...item, isFavorite: true }}
                onFavoriteToggle={handleToggle}
              />
            </Animated.View>
          )}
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
    justifyContent: "space-between",
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  title: {
    fontSize: FontSize["3xl"],
    fontWeight: FontWeight.heavy,
    letterSpacing: -0.7,
  },
  clearBtn: {
    width: 40,
    height: 40,
    borderRadius: Radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  list: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: 120,
  },
  row: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
});
