import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Pressable,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Phone, Lock, User, ArrowRight, ArrowLeft, Check } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../../components/ui/Button';
import { OlSotLogo } from '../../components/ui/OlSotLogo';
import { Input } from '../../components/ui/Input';
import { Spacing, FontSize, FontWeight, Radius } from '../../constants/theme';
import { normalizePhone } from '../../utils/format';
import { getApiErrorMessage } from '../../utils/apiError';

export default function RegisterScreen() {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const register = useAuthStore((s) => s.register);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+998');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [market, setMarket] = useState<'dubai_b2b' | 'uzb_b2b' | 'shaxsiy'>('dubai_b2b');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const PANELS: { key: 'dubai_b2b' | 'uzb_b2b' | 'shaxsiy'; title: string; desc: string }[] = [
    { key: 'dubai_b2b', title: 'DUBAI B2B', desc: t('auth.panelDubai') },
    { key: 'uzb_b2b', title: 'UZB B2B', desc: t('auth.panelUzb') },
    { key: 'shaxsiy', title: t('auth.panelPersonal'), desc: t('auth.panelPersonalDesc') },
  ];

  const handleRegister = async () => {
    setErrors({});
    const normalized = normalizePhone(phone);
    const newErrors: Record<string, string> = {};

    if (!/^\+998\d{9}$/.test(normalized)) {
      newErrors.phone = t('auth.invalidPhone');
    }
    if (password.length < 6) {
      newErrors.password = t('auth.invalidPassword');
    }
    if (password !== confirmPassword) {
      newErrors.confirmPassword = t('auth.passwordsDontMatch');
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      setLoading(true);
      await register({
        phone: normalized,
        password,
        name: name.trim(),
        language: i18n.language as 'uz' | 'ru' | 'en',
        market,
      });
    } catch (error: any) {
      Alert.alert(t('common.error'), getApiErrorMessage(error, t));
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.orb}>
            <LinearGradient
              colors={[colors.primary + '40', 'transparent']}
              style={styles.orbGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
          </View>

          {/* Back button */}
          <Pressable
            onPress={() => router.back()}
            style={[styles.backButton, { backgroundColor: colors.surfaceMuted }]}
            hitSlop={8}
          >
            <ArrowLeft size={20} color={colors.text} />
          </Pressable>

          {/* Header */}
          <Animated.View
            entering={FadeInDown.duration(500).delay(100)}
            style={styles.header}
          >
            <OlSotLogo size={92} showText={false} style={{ marginBottom: Spacing.md }} />
            <Text style={[styles.title, { color: colors.text }]}>
              {t('auth.registerTitle')}
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {t('auth.registerSubtitle')}
            </Text>
          </Animated.View>

          {/* Form */}
          <Animated.View
            entering={FadeInDown.duration(500).delay(200)}
            style={styles.form}
          >
            {/* Panel (market) tanlash */}
            <View style={styles.panelSection}>
              <Text style={[styles.panelLabel, { color: colors.text }]}>
                {t('auth.choosePanel')}
              </Text>
              {PANELS.map((p) => {
                const sel = market === p.key;
                return (
                  <Pressable
                    key={p.key}
                    onPress={() => setMarket(p.key)}
                    style={[
                      styles.panelCard,
                      {
                        borderColor: sel ? colors.primary : colors.border,
                        backgroundColor: sel ? colors.primary + '12' : colors.surface,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.panelRadio,
                        {
                          borderColor: sel ? colors.primary : colors.border,
                          backgroundColor: sel ? colors.primary : 'transparent',
                        },
                      ]}
                    >
                      {sel && <Check size={13} color="#FFFFFF" />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.panelTitle, { color: colors.text }]}>{p.title}</Text>
                      <Text style={[styles.panelDesc, { color: colors.textMuted }]}>{p.desc}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Input
              label={t('auth.name')}
              value={name}
              onChangeText={setName}
              placeholder={t('auth.namePlaceholder')}
              autoCapitalize="words"
              leftIcon={<User size={20} color={colors.textMuted} />}
            />

            <Input
              label={t('auth.phone')}
              value={phone}
              onChangeText={setPhone}
              placeholder={t('auth.phonePlaceholder')}
              keyboardType="phone-pad"
              leftIcon={<Phone size={20} color={colors.textMuted} />}
              error={errors.phone}
            />

            <Input
              label={t('auth.password')}
              value={password}
              onChangeText={setPassword}
              placeholder={t('auth.passwordPlaceholder')}
              isPassword
              leftIcon={<Lock size={20} color={colors.textMuted} />}
              error={errors.password}
            />

            <Input
              label={t('auth.confirmPassword')}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder={t('auth.passwordPlaceholder')}
              isPassword
              leftIcon={<Lock size={20} color={colors.textMuted} />}
              error={errors.confirmPassword}
            />

            <Button
              title={t('auth.register')}
              onPress={handleRegister}
              loading={loading}
              fullWidth
              size="lg"
              iconRight={<ArrowRight size={20} color="#FFFFFF" />}
              style={{ marginTop: Spacing.md }}
            />
          </Animated.View>

          {/* Login link */}
          <Animated.View
            entering={FadeInDown.duration(500).delay(300)}
            style={styles.bottomText}
          >
            <Text style={[styles.bottomTextNormal, { color: colors.textSecondary }]}>
              {t('auth.haveAccount')}{' '}
            </Text>
            <Pressable onPress={() => router.replace('/(auth)/login')} hitSlop={8}>
              <Text style={[styles.bottomTextLink, { color: colors.primary }]}>
                {t('auth.signIn')}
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
    paddingHorizontal: Spacing['2xl'],
    paddingBottom: Spacing['3xl'],
  },
  orb: {
    position: 'absolute',
    top: -100,
    left: -100,
    width: 300,
    height: 300,
    borderRadius: 9999,
  },
  orbGradient: {
    flex: 1,
    borderRadius: 9999,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.md,
  },
  header: {
    marginTop: Spacing['3xl'],
    marginBottom: Spacing['2xl'],
  },
  title: {
    fontSize: FontSize['3xl'],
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
  panelSection: {
    gap: Spacing.sm,
  },
  panelLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    marginBottom: 2,
  },
  panelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    borderWidth: 1.5,
    borderRadius: Radius.xl,
    padding: Spacing.md,
  },
  panelRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panelTitle: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.bold,
  },
  panelDesc: {
    fontSize: FontSize.xs,
    marginTop: 1,
  },
  bottomText: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing['2xl'],
  },
  bottomTextNormal: {
    fontSize: FontSize.md,
  },
  bottomTextLink: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
  },
});
