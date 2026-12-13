import { colors, radius, fontFamily, fontWeight, fontSize, touchTarget, duration } from '@kiyumoo/tokens';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'accent' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  onPress?: () => void;
  children: ReactNode;
}

const variantConfig: Record<Variant, { bg: string; text: string; border?: string }> = {
  primary: { bg: colors.btnPrimaryBg,  text: colors.btnPrimaryText },
  accent:  { bg: colors.btnAccentBg,   text: colors.btnAccentText  },
  outline: { bg: 'transparent',        text: colors.textPrimary, border: colors.borderDefault },
  ghost:   { bg: 'transparent',        text: colors.textPrimary },
};

const sizeConfig: Record<Size, { height: number; px: number; fontSize: number }> = {
  sm: { height: 36,                  px: 12, fontSize: fontSize.sm   },
  md: { height: touchTarget.android, px: 20, fontSize: fontSize.base },
  lg: { height: 56,                  px: 28, fontSize: fontSize.md   },
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  onPress,
  children,
}: ButtonProps) {
  const vc = variantConfig[variant];
  const sc = sizeConfig[size];
  const isDisabled = disabled || loading;

  const anim = new Animated.Value(1);

  const onPressIn = () => {
    Animated.timing(anim, { toValue: 0.95, duration: duration.fast, useNativeDriver: true }).start();
  };
  const onPressOut = () => {
    Animated.timing(anim, { toValue: 1, duration: duration.fast, useNativeDriver: true }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={isDisabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.base,
        {
          height: sc.height,
          paddingHorizontal: sc.px,
          borderRadius: radius.full,
          backgroundColor: isDisabled ? colors.bgDisabled : vc.bg,
          borderWidth: vc.border ? 1.5 : 0,
          borderColor: vc.border ?? 'transparent',
          width: fullWidth ? '100%' : undefined,
          opacity: isDisabled ? 0.5 : pressed ? 0.9 : 1,
        },
      ]}
    >
      {loading
        ? <ActivityIndicator size="small" color={vc.text} />
        : (
          <View style={styles.inner}>
            {leftIcon}
            <Text style={[styles.label, { fontSize: sc.fontSize, color: isDisabled ? colors.textDisabled : vc.text }]}>
              {children}
            </Text>
            {rightIcon}
          </View>
        )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontFamily: fontFamily.body,
    fontWeight: fontWeight.semibold,
    letterSpacing: 0.1,
  },
});
