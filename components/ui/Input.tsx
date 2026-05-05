import React, { useState, forwardRef } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ViewStyle,
  TextInputProps,
  Pressable,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Eye, EyeOff } from 'lucide-react-native';
import { useTheme } from '../../hooks/useTheme';
import { Radius, Spacing, FontSize, FontWeight } from '../../constants/theme';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  isPassword?: boolean;
}

export const Input = forwardRef<TextInput, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      containerStyle,
      isPassword = false,
      onFocus,
      onBlur,
      ...rest
    },
    ref
  ) => {
    const { colors } = useTheme();
    const [focused, setFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const focusAnim = useSharedValue(0);

    const borderStyle = useAnimatedStyle(() => {
      const borderColor = error
        ? colors.danger
        : focused
        ? colors.primary
        : colors.border;
      return {
        borderColor: withTiming(borderColor, { duration: 200 }),
      };
    });

    return (
      <View style={[styles.container, containerStyle]}>
        {label && (
          <Text style={[styles.label, { color: colors.textSecondary }]}>
            {label}
          </Text>
        )}

        <Animated.View
          style={[
            styles.inputWrapper,
            { backgroundColor: colors.surface },
            borderStyle,
          ]}
        >
          {leftIcon && <View style={styles.iconLeft}>{leftIcon}</View>}

          <TextInput
            ref={ref}
            style={[
              styles.input,
              { color: colors.text },
              leftIcon ? { paddingLeft: 0 } : null,
            ]}
            placeholderTextColor={colors.textMuted}
            secureTextEntry={isPassword && !showPassword}
            onFocus={(e) => {
              setFocused(true);
              focusAnim.value = withTiming(1);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              focusAnim.value = withTiming(0);
              onBlur?.(e);
            }}
            {...rest}
          />

          {isPassword && (
            <Pressable
              onPress={() => setShowPassword((v) => !v)}
              style={styles.iconRight}
              hitSlop={10}
            >
              {showPassword ? (
                <EyeOff size={20} color={colors.textMuted} />
              ) : (
                <Eye size={20} color={colors.textMuted} />
              )}
            </Pressable>
          )}

          {rightIcon && !isPassword && (
            <View style={styles.iconRight}>{rightIcon}</View>
          )}
        </Animated.View>

        {(error || hint) && (
          <Text
            style={[
              styles.helperText,
              { color: error ? colors.danger : colors.textMuted },
            ]}
          >
            {error || hint}
          </Text>
        )}
      </View>
    );
  }
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    marginBottom: Spacing.sm,
    letterSpacing: -0.1,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: Radius.lg,
    height: 56,
    paddingHorizontal: Spacing.lg,
  },
  input: {
    flex: 1,
    fontSize: FontSize.md,
    fontWeight: FontWeight.medium,
    height: '100%',
  },
  iconLeft: {
    marginRight: Spacing.md,
  },
  iconRight: {
    marginLeft: Spacing.md,
  },
  helperText: {
    fontSize: FontSize.xs,
    marginTop: Spacing.xs,
    marginLeft: Spacing.xs,
  },
});
