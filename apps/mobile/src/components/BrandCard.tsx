import { colors, radius, fontFamily, fontWeight, fontSize, spacing, rnElevation } from '@kiyumoo/tokens';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

interface BrandCardProps {
  logoUrl: string;
  brandName: string;
  productCount?: number;
  isVerified?: boolean;
  onPress?: () => void;
}

export function BrandCard({ logoUrl, brandName, productCount, isVerified, onPress }: BrandCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.9 : 1 }]}
    >
      <View style={styles.logoWrap}>
        <Image source={{ uri: logoUrl }} style={styles.logo} resizeMode="contain" />
      </View>
      <View style={styles.textWrap}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>{brandName}</Text>
          {isVerified && (
            <Text style={{ color: colors.verifiedBadgeText, fontSize: 14 }}>✓</Text>
          )}
        </View>
        {productCount != null && (
          <Text style={styles.count}>{productCount} products</Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.xl,
    padding: spacing[4],
    alignItems: 'center',
    gap: spacing[2],
    minWidth: 100,
    ...rnElevation.sm,
  },
  logoWrap: {
    width: 60,
    height: 60,
    borderRadius: radius.lg,
    backgroundColor: colors.bgSecondary,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 60, height: 60 },
  textWrap: { alignItems: 'center' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { fontFamily: fontFamily.body, fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textPrimary },
  count: { fontFamily: fontFamily.body, fontSize: fontSize.xs, color: colors.textSecondary, marginTop: 2 },
});
