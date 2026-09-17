import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';

import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { useWholesaleCart } from '../store/wholesaleCartStore';
import { initI18n } from '../locales';
import { AccountBlockedModal } from '../components/ui/AccountBlockedModal';
import { OlSotLogo } from '../components/ui/OlSotLogo';

SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Navigatsiya guard — login majburiy emas, onboarding yo'q.
 * Login bo'lgan foydalanuvchi auth ekranidan tabs'ga o'tadi.
 */
function useProtectedRoute() {
  const segments = useSegments();
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();

  useEffect(() => {
    if (!isInitialized) return;
    const inAuthGroup = segments[0] === '(auth)';
    if (user && inAuthGroup) {
      // Login qilingan foydalanuvchi auth ekranidан tabs'ga
      router.replace('/(tabs)');
    } else if (!user && !inAuthGroup) {
      // Ro'yxatdan o'tmagan — birinchi kirishда register so'raladi
      router.replace('/(auth)/register');
    }
  }, [user, isInitialized, segments]);
}

function RootLayoutNav() {
  useProtectedRoute();
  const { isDark } = useThemeStore();

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: 'transparent' },
        }}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="ai" />
        <Stack.Screen name="grades" />
        <Stack.Screen name="customs-calculator" />
        <Stack.Screen name="service-fees" />
        <Stack.Screen name="cargo-prices" />
        <Stack.Screen name="service-settings" />
        <Stack.Screen name="wholesale" />
        <Stack.Screen name="wholesale-product" />
        <Stack.Screen name="wholesale-admin" />
        <Stack.Screen name="wholesale-settings" />
        <Stack.Screen name="users-admin" />
        <Stack.Screen
          name="product/[id]"
          options={{ animation: 'slide_from_bottom', presentation: 'modal' }}
        />
      </Stack>
      <AccountBlockedModal />
    </>
  );
}

/**
 * Ilova ochilganda ko'rsatiladigan animatsiyali logo intro.
 * Logo kattalashib paydo bo'ladi, ushlab turadi, keyin yo'qoladi.
 */
function AnimatedSplash({ onDone }: { onDone: () => void }) {
  const cover = useSharedValue(1);
  const scale = useSharedValue(0.6);
  const logoOpacity = useSharedValue(0);
  const translateY = useSharedValue(12);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 450 });
    translateY.value = withSpring(0, { damping: 13, stiffness: 120 });
    scale.value = withSpring(1, { damping: 11, stiffness: 110 });
    cover.value = withDelay(
      1500,
      withTiming(0, { duration: 450 }, (fin) => {
        if (fin) runOnJS(onDone)();
      })
    );
  }, []);

  const coverStyle = useAnimatedStyle(() => ({ opacity: cover.value }));
  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, styles.splash, coverStyle]} pointerEvents="none">
      <Animated.View style={logoStyle}>
        <OlSotLogo size={150} />
      </Animated.View>
    </Animated.View>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [splashDone, setSplashDone] = useState(false);
  const initAuth = useAuthStore((s) => s.initialize);
  const initTheme = useThemeStore((s) => s.initialize);

  useEffect(() => {
    const init = async () => {
      try {
        await Promise.all([
          initI18n(),
          initAuth(),
          initTheme(),
          useWholesaleCart.getState().hydrate(),
        ]);
      } catch (e) {
        console.error('Init xato:', e);
      } finally {
        setReady(true);
        await SplashScreen.hideAsync();
      }
    };
    init();
  }, []);

  if (!ready) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <RootLayoutNav />
          {!splashDone && <AnimatedSplash onDone={() => setSplashDone(true)} />}
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  splash: {
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
});
