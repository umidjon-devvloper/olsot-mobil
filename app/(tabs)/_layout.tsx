import React from 'react';
import { Tabs } from 'expo-router';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { useTranslation } from 'react-i18next';
import { BlurView } from 'expo-blur';
import { Home, Boxes, Heart, User, Bell, Search } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '../../hooks/useTheme';
import { useAuthStore } from '../../store/authStore';
import { Spacing, FontSize, FontWeight, Animation } from '../../constants/theme';

/**
 * Custom Tab Bar - professional, smooth animations
 */
function CustomTabBar({ state, descriptors, navigation }: any) {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.tabBarWrapper}>
      <BlurView
        intensity={isDark ? 40 : 60}
        tint={isDark ? 'dark' : 'light'}
        style={[
          styles.tabBar,
          {
            backgroundColor: isDark
              ? 'rgba(19, 19, 26, 0.85)'
              : 'rgba(255, 255, 255, 0.85)',
            borderTopColor: colors.tabBarBorder,
            // Android tizim navigatsiya paneli / iOS home indikatori uchun joy
            paddingBottom: Math.max(insets.bottom, Spacing.md),
          },
        ]}
      >
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            Haptics.selectionAsync();
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TabBarItem
              key={route.key}
              isFocused={isFocused}
              icon={options.tabBarIcon}
              label={options.title || route.name}
              onPress={onPress}
              activeColor={colors.tabBarActive}
              inactiveColor={colors.tabBarInactive}
            />
          );
        })}
      </BlurView>
    </View>
  );
}

interface TabBarItemProps {
  isFocused: boolean;
  icon: any;
  label: string;
  onPress: () => void;
  activeColor: string;
  inactiveColor: string;
}

const TabBarItem: React.FC<TabBarItemProps> = ({
  isFocused,
  icon,
  label,
  onPress,
  activeColor,
  inactiveColor,
}) => {
  const scale = useSharedValue(isFocused ? 1.1 : 1);

  React.useEffect(() => {
    scale.value = withSpring(isFocused ? 1.1 : 1, Animation.springBouncy);
  }, [isFocused]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const Icon = icon;
  const color = isFocused ? activeColor : inactiveColor;

  return (
    <Pressable onPress={onPress} style={styles.tabItem} hitSlop={8}>
      <Animated.View style={animatedStyle}>
        {Icon && <Icon size={22} color={color} strokeWidth={isFocused ? 2.5 : 2} />}
      </Animated.View>
      <Text
        style={[
          styles.tabLabel,
          {
            color,
            fontWeight: isFocused ? FontWeight.bold : FontWeight.medium,
          },
        ]}
      >
        {label}
      </Text>
      {isFocused && (
        <View
          style={[
            styles.activeDot,
            { backgroundColor: activeColor },
          ]}
        />
      )}
    </Pressable>
  );
};

export default function TabsLayout() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const isPersonal = user?.market === 'shaxsiy';

  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: Home,
        }}
      />
      <Tabs.Screen
        name="categories"
        options={{
          title: isPersonal ? t('tabs.search') : t('tabs.wholesale'),
          tabBarIcon: isPersonal ? Search : Boxes,
        }}
      />
      
      <Tabs.Screen
        name="favorites"
        options={{
          title: t('tabs.favorites'),
          tabBarIcon: Heart,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
          tabBarIcon: User,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  tabBar: {
    flexDirection: 'row',
    paddingTop: Spacing.md,
    paddingBottom: Platform.OS === 'ios' ? 28 : Spacing.md,
    paddingHorizontal: Spacing.sm,
    borderTopWidth: 1,
    overflow: 'hidden',
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    position: 'relative',
  },
  tabLabel: {
    fontSize: FontSize.xs,
    letterSpacing: -0.1,
  },
  activeDot: {
    position: 'absolute',
    top: -Spacing.md - 1,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
