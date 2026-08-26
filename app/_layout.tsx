import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { useWholesaleCart } from '../store/wholesaleCartStore';
import { initI18n } from '../locales';
import { Config } from '../constants/config';
import { AccountBlockedModal } from '../components/ui/AccountBlockedModal';

/**
 * Expo SDK 54 - Root Layout
 *
 * SDK 54 dagi muhim o'zgarishlar:
 * - React 19.1 + React Native 0.81
 * - Reanimated v4 (worklets bilan)
 * - Edge-to-edge avtomatik (Android 16+ majburiy)
 * - Expo Router v6
 */

// Splash screen avto-yashirilishini oldini olish
SplashScreen.preventAutoHideAsync().catch(() => {});

// React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 daqiqa
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Auth navigation guard
 * Token'ga qarab to'g'ri sahifaga yo'naltirish
 */
function useProtectedRoute() {
  const segments = useSegments();
  const router = useRouter();
  const { user, isInitialized } = useAuthStore();
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean | null>(null);

  // Onboarding status ini kuzatish - har safar screen focus bo'lganda
  useEffect(() => {
    const checkOnboarding = async () => {
      const value = await AsyncStorage.getItem(Config.STORAGE.ONBOARDING);
      setOnboardingCompleted(value === 'true');
    };
    
    checkOnboarding();
    
    // Har 300ms da tekshirish (onboarding tugagani bilish uchun)
    const interval = setInterval(checkOnboarding, 300);
    
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!isInitialized || onboardingCompleted === null) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = segments[0] === 'onboarding';

    // Onboarding ko'rilmagan - faqat onboarding da bo'lmasa redirect
    if (!onboardingCompleted && !inOnboarding) {
      router.replace('/onboarding');
      return;
    }

    // Onboarding ko'rilgan va user yo'q - tabs ga redirect (login majburiy emas)
    // Faqat hozirgi route onboarding bo'lsa
    if (onboardingCompleted && !user && inOnboarding) {
      router.replace('/(tabs)');
      return;
    }

    // Login bo'lgan - tabs ga redirect
    if (user && (inAuthGroup || inOnboarding)) {
      router.replace('/(tabs)');
      return;
    }
  }, [user, isInitialized, segments, onboardingCompleted]);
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
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="notifications" />
        <Stack.Screen name="ai" />
        <Stack.Screen name="grades" />
        <Stack.Screen name="customs-calculator" />
        <Stack.Screen name="service-fees" />
        <Stack.Screen name="service-settings" />
        <Stack.Screen name="wholesale" />
        <Stack.Screen name="wholesale-product" />
        <Stack.Screen name="wholesale-admin" />
        <Stack.Screen name="wholesale-settings" />
        <Stack.Screen name="users-admin" />
        <Stack.Screen
          name="product/[id]"
          options={{
            animation: 'slide_from_bottom',
            presentation: 'modal',
          }}
        />
      </Stack>
      <AccountBlockedModal />
    </>
  );
}

export default function RootLayout() {
  const [ready, setReady] = useState(false);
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
    return null; // Splash ko'rinib turadi
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <RootLayoutNav />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
