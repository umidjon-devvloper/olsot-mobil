import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  Pressable,
  StatusBar as RNStatusBar,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  interpolate,
  useAnimatedScrollHandler,
  Extrapolation,
  FadeIn,
  FadeInDown,
  SharedValue,
} from 'react-native-reanimated';
import { ArrowRight, Sparkles, ShoppingBag, Bell } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';

import { useTheme } from '../hooks/useTheme';
import { Spacing, FontSize, FontWeight, Radius, Animation } from '../constants/theme';
import { Config } from '../constants/config';
import { Button } from '../components/ui/Button';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList);

interface Slide {
  id: string;
  icon: React.ComponentType<any>;
  iconBg: string;
  gradient: [string, string];
  titleKey: string;
  subtitleKey: string;
  decorations: React.ReactNode;
}

const slides: Slide[] = [
  {
    id: '1',
    icon: ShoppingBag,
    iconBg: '#FF6B35',
    gradient: ['#FF6B35', '#E85A28'],
    titleKey: 'onboarding.slide1.title',
    subtitleKey: 'onboarding.slide1.subtitle',
    decorations: null,
  },
  {
    id: '2',
    icon: Sparkles,
    iconBg: '#6366F1',
    gradient: ['#6366F1', '#4F46E5'],
    titleKey: 'onboarding.slide2.title',
    subtitleKey: 'onboarding.slide2.subtitle',
    decorations: null,
  },
  {
    id: '3',
    icon: Bell,
    iconBg: '#10B981',
    gradient: ['#10B981', '#059669'],
    titleKey: 'onboarding.slide3.title',
    subtitleKey: 'onboarding.slide3.subtitle',
    decorations: null,
  },
];

/**
 * Professional Onboarding
 *
 * 3 ta slide, har birida:
 * - Animated icon
 * - Decorative shapes (parallax)
 * - Smooth transitions
 * - Progress indicator
 */
export default function OnboardingScreen() {
  const { colors, isDark } = useTheme();
  const { t } = useTranslation();
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    Haptics.selectionAsync();
    handleFinish();
  };

  const handleFinish = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    try {
      // Avval AsyncStorage ga yozish
      await AsyncStorage.setItem(Config.STORAGE.ONBOARDING, 'true');
      // Keyin darhol navigate qilish
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Onboarding finish error:', error);
      // Xatolik bo'lsa ham navigate qilish
      router.replace('/(tabs)');
    }
  };

  const onMomentumScrollEnd = (e: any) => {
    const index = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
    setCurrentIndex(index);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <RNStatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Skip button */}
      {currentIndex < slides.length - 1 && (
        <Animated.View
          entering={FadeIn.duration(400)}
          style={styles.skipContainer}
        >
          <Pressable onPress={handleSkip} hitSlop={20}>
            <Text style={[styles.skipText, { color: colors.textSecondary }]}>
              {t('onboarding.skip')}
            </Text>
          </Pressable>
        </Animated.View>
      )}

      {/* Slides */}
      <AnimatedFlatList
        ref={flatListRef}
        data={slides}
        keyExtractor={(item: any) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={scrollHandler}
        onMomentumScrollEnd={onMomentumScrollEnd}
        scrollEventThrottle={16}
        renderItem={({ item, index }: any) => (
          <SlideItem slide={item} index={index} scrollX={scrollX} />
        )}
      />

      {/* Bottom controls */}
      <View style={styles.bottomContainer}>
        {/* Pagination dots */}
        <View style={styles.pagination}>
          {slides.map((_, i) => (
            <PaginationDot
              key={i}
              index={i}
              scrollX={scrollX}
              activeColor={colors.primary}
              inactiveColor={colors.borderStrong}
            />
          ))}
        </View>

        {/* Action button */}
        <Button
          title={
            currentIndex === slides.length - 1
              ? t('onboarding.getStarted')
              : t('onboarding.next')
          }
          onPress={handleNext}
          fullWidth
          size="lg"
          iconRight={<ArrowRight size={20} color="#FFFFFF" />}
        />
      </View>
    </View>
  );
}

/**
 * Bitta slide komponenti
 */
interface SlideItemProps {
  slide: Slide;
  index: number;
  scrollX: SharedValue<number>;
}

const SlideItem: React.FC<SlideItemProps> = ({ slide, index, scrollX }) => {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const Icon = slide.icon;

  const inputRange = [
    (index - 1) * SCREEN_WIDTH,
    index * SCREEN_WIDTH,
    (index + 1) * SCREEN_WIDTH,
  ];

  const iconAnimStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollX.value,
      inputRange,
      [0.5, 1, 0.5],
      Extrapolation.CLAMP
    );
    const rotate = interpolate(
      scrollX.value,
      inputRange,
      [-30, 0, 30],
      Extrapolation.CLAMP
    );
    return {
      transform: [{ scale }, { rotate: `${rotate}deg` }],
    };
  });

  const textAnimStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0, 1, 0],
      Extrapolation.CLAMP
    );
    const translateY = interpolate(
      scrollX.value,
      inputRange,
      [50, 0, 50],
      Extrapolation.CLAMP
    );
    return {
      opacity,
      transform: [{ translateY }],
    };
  });

  // Decorative shapes
  const shape1Style = useAnimatedStyle(() => {
    const translateX = interpolate(
      scrollX.value,
      inputRange,
      [-100, 0, 100],
      Extrapolation.CLAMP
    );
    return { transform: [{ translateX }] };
  });

  const shape2Style = useAnimatedStyle(() => {
    const translateX = interpolate(
      scrollX.value,
      inputRange,
      [100, 0, -100],
      Extrapolation.CLAMP
    );
    return { transform: [{ translateX }] };
  });

  return (
    <View style={styles.slide}>
      {/* Decorative background shapes */}
      <Animated.View style={[styles.shape, styles.shape1, shape1Style]}>
        <LinearGradient
          colors={[slide.gradient[0] + '30', 'transparent']}
          style={styles.shapeGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      <Animated.View style={[styles.shape, styles.shape2, shape2Style]}>
        <LinearGradient
          colors={[slide.gradient[1] + '20', 'transparent']}
          style={styles.shapeGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </Animated.View>

      {/* Icon */}
      <Animated.View style={[styles.iconWrapper, iconAnimStyle]}>
        <LinearGradient
          colors={slide.gradient}
          style={styles.iconGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Icon size={64} color="#FFFFFF" strokeWidth={2} />
        </LinearGradient>

        {/* Glow effect */}
        <View style={[styles.iconGlow, { backgroundColor: slide.iconBg + '40' }]} />
      </Animated.View>

      {/* Texts */}
      <Animated.View style={[styles.textContainer, textAnimStyle]}>
        <Text style={[styles.title, { color: colors.text }]}>
          {t(slide.titleKey)}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {t(slide.subtitleKey)}
        </Text>
      </Animated.View>
    </View>
  );
};

/**
 * Pagination dot
 */
interface PaginationDotProps {
  index: number;
  scrollX: SharedValue<number>;
  activeColor: string;
  inactiveColor: string;
}

const PaginationDot: React.FC<PaginationDotProps> = ({
  index,
  scrollX,
  activeColor,
  inactiveColor,
}) => {
  const dotStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * SCREEN_WIDTH,
      index * SCREEN_WIDTH,
      (index + 1) * SCREEN_WIDTH,
    ];

    const width = interpolate(
      scrollX.value,
      inputRange,
      [8, 28, 8],
      Extrapolation.CLAMP
    );

    return { width };
  });

  const colorStyle = useAnimatedStyle(() => {
    const inputRange = [
      (index - 1) * SCREEN_WIDTH,
      index * SCREEN_WIDTH,
      (index + 1) * SCREEN_WIDTH,
    ];

    const opacity = interpolate(
      scrollX.value,
      inputRange,
      [0.3, 1, 0.3],
      Extrapolation.CLAMP
    );

    return { opacity };
  });

  return (
    <Animated.View
      style={[
        styles.dot,
        { backgroundColor: activeColor },
        dotStyle,
        colorStyle,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  skipContainer: {
    position: 'absolute',
    top: 60,
    right: Spacing.xl,
    zIndex: 10,
  },
  skipText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
  },
  slide: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing['3xl'],
  },
  shape: {
    position: 'absolute',
    borderRadius: 9999,
  },
  shape1: {
    width: 400,
    height: 400,
    top: -100,
    left: -150,
    opacity: 0.6,
  },
  shape2: {
    width: 300,
    height: 300,
    bottom: 100,
    right: -120,
    opacity: 0.5,
  },
  shapeGradient: {
    flex: 1,
    borderRadius: 9999,
  },
  iconWrapper: {
    marginBottom: Spacing['4xl'],
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconGradient: {
    width: 160,
    height: 160,
    borderRadius: Radius['3xl'],
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '-8deg' }],
  },
  iconGlow: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: Radius['3xl'],
    zIndex: -1,
    opacity: 0.5,
  },
  textContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: FontSize['4xl'],
    fontWeight: FontWeight.heavy,
    textAlign: 'center',
    letterSpacing: -1,
    marginBottom: Spacing.lg,
    lineHeight: 40,
  },
  subtitle: {
    fontSize: FontSize.md,
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 320,
    fontWeight: FontWeight.regular,
  },
  bottomContainer: {
    position: 'absolute',
    bottom: 50,
    left: Spacing['2xl'],
    right: Spacing['2xl'],
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: Spacing.xl,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
});
