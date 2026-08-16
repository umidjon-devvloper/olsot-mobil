import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import Animated, { FadeInDown, FadeIn } from "react-native-reanimated";
import { Phone, Lock, ArrowRight, ArrowLeft } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

import { useTheme } from "../../hooks/useTheme";
import { useAuthStore } from "../../store/authStore";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Spacing, FontSize, FontWeight, Radius } from "../../constants/theme";
import { normalizePhone } from "../../utils/format";
import { getApiErrorMessage } from "../../utils/apiError";

export default function LoginScreen() {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const [phone, setPhone] = useState("+998");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ phone?: string; password?: string }>(
    {},
  );

  const handleLogin = async () => {
    setErrors({});
    const normalized = normalizePhone(phone);

    // Validatsiya
    const newErrors: typeof errors = {};
    if (!/^\+998\d{9}$/.test(normalized)) {
      newErrors.phone = t("auth.invalidPhone");
    }
    if (password.length < 6) {
      newErrors.password = t("auth.invalidPassword");
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);
      await login(normalized, password);
      // Navigation _layout.tsx ichidagi guard tomonidan amalga oshiriladi
    } catch (error: any) {
      Alert.alert(
        t("common.error"),
        getApiErrorMessage(error, t, "auth.loginError"),
      );
    } finally {
      setLoading(false);
    }
  };

  const switchLanguage = (lng: "uz" | "ru" | "en") => {
    i18n.changeLanguage(lng);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Decorative gradient orb */}
          <View style={styles.orb}>
            <LinearGradient
              colors={[colors.primary + "40", "transparent"]}
              style={styles.orbGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
          </View>

          {/* Top bar: orqaga qaytish + til tanlash */}
          <Animated.View entering={FadeIn.duration(400)} style={styles.topBar}>
            <Pressable
              onPress={() =>
                router.canGoBack() ? router.back() : router.replace("/(tabs)")
              }
              style={[
                styles.backButton,
                { backgroundColor: colors.surfaceMuted },
              ]}
              hitSlop={8}
            >
              <ArrowLeft size={20} color={colors.text} />
            </Pressable>

            <View style={styles.langSwitcher}>
              {(["uz", "ru", "en"] as const).map((lng) => (
                <Pressable
                  key={lng}
                  onPress={() => switchLanguage(lng)}
                  style={[
                    styles.langButton,
                    {
                      backgroundColor:
                        i18n.language === lng
                          ? colors.primary
                          : colors.surfaceMuted,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.langText,
                      {
                        color:
                          i18n.language === lng
                            ? "#FFFFFF"
                            : colors.textSecondary,
                      },
                    ]}
                  >
                    {lng.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Animated.View>

          {/* Header */}
          <Animated.View
            entering={FadeInDown.duration(500).delay(100)}
            style={styles.header}
          >
            <View
              style={[
                styles.logoContainer,
                { backgroundColor: colors.primary + "20" },
              ]}
            >
              <Text style={[styles.logoText, { color: colors.primary }]}>
                O
              </Text>
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {t("auth.welcomeBack")}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t("auth.loginSubtitle")}
            </Text>
          </Animated.View>

          {/* Form */}
          <Animated.View
            entering={FadeInDown.duration(500).delay(200)}
            style={styles.form}
          >
            <Input
              label={t("auth.phone")}
              value={phone}
              onChangeText={setPhone}
              placeholder={t("auth.phonePlaceholder")}
              keyboardType="phone-pad"
              autoComplete="tel"
              leftIcon={<Phone size={20} color={colors.textMuted} />}
              error={errors.phone}
            />

            <Input
              label={t("auth.password")}
              value={password}
              onChangeText={setPassword}
              placeholder={t("auth.passwordPlaceholder")}
              isPassword
              leftIcon={<Lock size={20} color={colors.textMuted} />}
              error={errors.password}
            />

            <Button
              title={t("auth.login")}
              onPress={handleLogin}
              loading={loading}
              fullWidth
              size="lg"
              iconRight={<ArrowRight size={20} color="#FFFFFF" />}
              style={{ marginTop: Spacing.md }}
            />
          </Animated.View>

          {/* Register link */}
          <Animated.View
            entering={FadeInDown.duration(500).delay(300)}
            style={styles.bottomText}
          >
            <Text
              style={[styles.bottomTextNormal, { color: colors.textSecondary }]}
            >
              {t("auth.noAccount")}{" "}
            </Text>
            <Pressable
              onPress={() => router.push("/(auth)/register")}
              hitSlop={8}
            >
              <Text style={[styles.bottomTextLink, { color: colors.primary }]}>
                {t("auth.signUp")}
              </Text>
            </Pressable>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing["2xl"],
    paddingBottom: Spacing["3xl"],
  },
  orb: {
    position: "absolute",
    top: -100,
    right: -100,
    width: 300,
    height: 300,
    borderRadius: 9999,
  },
  orbGradient: {
    flex: 1,
    borderRadius: 9999,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: Spacing.md,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.lg,
    alignItems: "center",
    justifyContent: "center",
  },
  langSwitcher: {
    flexDirection: "row",
    gap: 6,
  },
  langButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  langText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.bold,
    letterSpacing: 0.5,
  },
  header: {
    marginTop: Spacing["4xl"],
    marginBottom: Spacing["3xl"],
  },
  logoContainer: {
    width: 64,
    height: 64,
    borderRadius: Radius.xl,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
  },
  logoText: {
    fontSize: 32,
    fontWeight: FontWeight.heavy,
    letterSpacing: -2,
  },
  title: {
    fontSize: FontSize["3xl"],
    fontWeight: FontWeight.heavy,
    letterSpacing: -1,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: FontSize.md,
    lineHeight: 22,
  },
  form: {
    gap: Spacing.lg,
  },
  bottomText: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing["3xl"],
  },
  bottomTextNormal: {
    fontSize: FontSize.md,
  },
  bottomTextLink: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
});
