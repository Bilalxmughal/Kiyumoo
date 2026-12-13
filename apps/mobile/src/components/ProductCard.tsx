import { colors, radius, fontFamily, fontWeight, fontSize, spacing, rnElevation } from '@kiyumoo/tokens';
import { Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface ProductCardProps {
  imageUrl: string;
  brandName: string;
  productName: string;
  price: string;
  originalPrice?: string;
  discountLabel?: string;
  cashbackLabel?: string;
  isWishlisted?: boolean;
  onWishlistToggle?: () => void;
  onPress?: () => void;
  width?: number;
}

export function ProductCard({
  imageUrl,
  brandName,
  productName,
  price,
  originalPrice,
  discountLabel,
  cashbackLabel,
  isWishlisted = false,
  onWishlistToggle,
  onPress,
  width,
}: ProductCardProps) {
  const imgHeight = width ? width * 1.2 : 200;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { width, opacity: pressed ? 0.95 : 1 },
      ]}
    >
      {/* Image */}
      <View style={[styles.imageContainer, { height: imgHeight }]}>
        <Image source={{ uri: imageUrl }} style={StyleSheet.absoluteFill} resizeMode="cover" />

        {/* Badges */}
        <View style={styles.badges}>
          {discountLabel && (
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>{discountLabel}</Text>
            </View>
          )}
          {cashbackLabel && (
            <View style={styles.cashbackBadge}>
              <Text style={styles.cashbackText}>{cashbackLabel}</Text>
            </View>
          )}
        </View>

        {/* Wishlist */}
        <TouchableOpacity
          onPress={onWishlistToggle}
          hitSlop={12}
          style={styles.wishlistBtn}
          accessibilityLabel={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Text style={{ color: isWishlisted ? colors.error : colors.textSecondary, fontSize: 16 }}>
            {isWishlisted ? '♥' : '♡'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Info */}
      <View style={styles.info}>
        <Text style={styles.brandName}>{brandName}</Text>
        <Text style={styles.productName} numberOfLines={2}>{productName}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{price}</Text>
          {originalPrice && <Text style={styles.originalPrice}>{originalPrice}</Text>}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.bgSurface,
    borderRadius: radius.xl,
    overflow: 'hidden',
    ...rnElevation.sm,
  },
  imageContainer: {
    backgroundColor: colors.bgSecondary,
    overflow: 'hidden',
    position: 'relative',
  },
  badges: {
    position: 'absolute',
    top: spacing[2],
    left: spacing[2],
    gap: 4,
  },
  discountBadge: {
    backgroundColor: colors.discountBadgeBg,
    borderRadius: radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  discountText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    color: colors.discountBadgeText,
  },
  cashbackBadge: {
    backgroundColor: colors.cashbackBadgeBg,
    borderRadius: radius.full,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  cashbackText: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.bold,
    color: colors.cashbackBadgeText,
  },
  wishlistBtn: {
    position: 'absolute',
    top: spacing[2],
    right: spacing[2],
    width: 32,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.90)',
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...rnElevation.sm,
  },
  info: {
    padding: spacing[3],
    paddingTop: spacing[2],
  },
  brandName: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.medium,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  productName: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.semibold,
    color: colors.textPrimary,
    marginBottom: 6,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  price: {
    fontFamily: fontFamily.heading,
    fontSize: fontSize.base,
    fontWeight: fontWeight.bold,
    color: colors.priceCurrent,
  },
  originalPrice: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.xs,
    color: colors.priceOriginal,
    textDecorationLine: 'line-through',
  },
});
