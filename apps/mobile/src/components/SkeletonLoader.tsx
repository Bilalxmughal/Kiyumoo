import { colors, radius } from '@kiyumoo/tokens';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import type { ViewStyle } from 'react-native';

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function SkeletonLoader({ width = '100%', height = 20, borderRadius = radius.sm, style }: SkeletonLoaderProps) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: colors.borderDefault,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function ProductCardSkeleton({ width }: { width?: number }) {
  const imgHeight = width ? width * 1.2 : 200;
  return (
    <View style={[styles.card, { width }]}>
      <SkeletonLoader height={imgHeight} borderRadius={0} />
      <View style={styles.info}>
        <SkeletonLoader height={12} width="40%" />
        <SkeletonLoader height={14} style={{ marginTop: 6 }} />
        <SkeletonLoader height={14} width="70%" style={{ marginTop: 4 }} />
        <SkeletonLoader height={16} width="40%" style={{ marginTop: 8 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.bgSurface, borderRadius: radius.xl, overflow: 'hidden' },
  info: { padding: 12, gap: 2 },
});
