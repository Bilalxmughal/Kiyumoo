import { Button } from '../../src/components';
import { colors, fontFamily, fontWeight, fontSize, spacing, radius, rnElevation } from '@kiyumoo/tokens';
import { useState } from 'react';
import { Dimensions, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const MOCK_PRODUCT = {
  id: '1',
  brandName: 'Bareeze',
  brandLogo: 'https://placehold.co/40x40/F3F1EB/27252C?text=B',
  name: 'Classic Lawn Suit — Summer Edition',
  description: 'Premium quality lawn fabric with intricate embroidery. Perfect for summer occasions. Machine washable, colorfast.',
  images: [
    'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600',
    'https://images.unsplash.com/photo-1594938298603-c8148c4b4d7d?w=600',
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600',
  ],
  price: 4500,
  comparePrice: 6000,
  discountPct: 25,
  cashbackPct: 3,
  colors: [
    { label: 'Navy', hex: '#1E3A5F' },
    { label: 'Blush', hex: '#E8B4B8' },
    { label: 'Mint', hex: '#B2DFDB' },
  ],
  sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  rating: 4.7,
  reviewCount: 128,
  stock: 12,
};

function formatPKR(paisa: number) {
  return `PKR ${(paisa / 100).toLocaleString('en-PK')}`;
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const p = MOCK_PRODUCT;

  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);

  const discountAmount = p.comparePrice - p.price;

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>

      {/* Back + Wishlist bar (floating) */}
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.iconBtn}>
          <Text style={{ fontSize: 20 }}>←</Text>
        </Pressable>
        <Pressable onPress={() => setWishlisted(!wishlisted)} style={styles.iconBtn}>
          <Text style={{ fontSize: 20, color: wishlisted ? colors.error : colors.textPrimary }}>
            {wishlisted ? '♥' : '♡'}
          </Text>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>

        {/* Images */}
        <ScrollView
          horizontal pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={e => setActiveImage(Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH))}
          style={styles.imageScroll}
        >
          {p.images.map((uri, i) => (
            <Image key={i} source={{ uri }} style={[styles.heroImage, { width: SCREEN_WIDTH }]} resizeMode="cover" />
          ))}
        </ScrollView>

        {/* Dot indicators */}
        <View style={styles.dots}>
          {p.images.map((_, i) => (
            <View key={i} style={[styles.dot, i === activeImage && styles.dotActive]} />
          ))}
        </View>

        <View style={styles.body}>

          {/* Brand */}
          <View style={styles.brandRow}>
            <Image source={{ uri: p.brandLogo }} style={styles.brandLogo} />
            <View style={{ flex: 1 }}>
              <Text style={styles.brandName}>{p.brandName}</Text>
              <View style={styles.ratingRow}>
                <Text style={styles.star}>★</Text>
                <Text style={styles.rating}>{p.rating}</Text>
                <Text style={styles.reviews}>({p.reviewCount} reviews)</Text>
              </View>
            </View>
            <View style={styles.discountBadge}>
              <Text style={styles.discountText}>-{p.discountPct}%</Text>
            </View>
          </View>

          {/* Name */}
          <Text style={styles.productName}>{p.name}</Text>

          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={styles.price}>PKR {p.price.toLocaleString()}</Text>
            <Text style={styles.comparePrice}>PKR {p.comparePrice.toLocaleString()}</Text>
            <View style={styles.cashbackBadge}>
              <Text style={styles.cashbackText}>{p.cashbackPct}% Cashback</Text>
            </View>
          </View>

          {/* Color */}
          <Text style={styles.optionLabel}>Color: <Text style={{ color: colors.textPrimary }}>{p.colors[selectedColor].label}</Text></Text>
          <View style={styles.colorsRow}>
            {p.colors.map((c, i) => (
              <Pressable
                key={i}
                onPress={() => setSelectedColor(i)}
                style={[styles.colorDot, { backgroundColor: c.hex }, selectedColor === i && styles.colorDotSelected]}
              />
            ))}
          </View>

          {/* Size */}
          <Text style={[styles.optionLabel, { marginTop: spacing[4] }]}>Size</Text>
          <View style={styles.sizesRow}>
            {p.sizes.map(s => (
              <Pressable
                key={s}
                onPress={() => setSelectedSize(s)}
                style={[styles.sizeChip, selectedSize === s && styles.sizeChipActive]}
              >
                <Text style={[styles.sizeText, selectedSize === s && styles.sizeTextActive]}>{s}</Text>
              </Pressable>
            ))}
          </View>

          {/* Quantity */}
          <View style={styles.qtyRow}>
            <Text style={styles.optionLabel}>Quantity</Text>
            <View style={styles.qtyControl}>
              <Pressable onPress={() => qty > 1 && setQty(q => q - 1)} style={styles.qtyBtn}>
                <Text style={styles.qtyBtnText}>−</Text>
              </Pressable>
              <Text style={styles.qtyValue}>{qty}</Text>
              <Pressable onPress={() => setQty(q => q + 1)} style={styles.qtyBtn}>
                <Text style={styles.qtyBtnText}>+</Text>
              </Pressable>
            </View>
          </View>

          {/* Description */}
          <Text style={styles.optionLabel}>Description</Text>
          <Text style={styles.description}>{p.description}</Text>

          {/* Stock */}
          <Text style={styles.stockText}>Only {p.stock} left in stock</Text>

          <View style={{ height: spacing[10] }} />
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.cta}>
        <View style={{ flex: 1 }}>
          <Text style={styles.ctaPrice}>PKR {(p.price * qty).toLocaleString()}</Text>
          <Text style={styles.ctaSaved}>Save PKR {(discountAmount * qty).toLocaleString()}</Text>
        </View>
        <View style={{ flex: 1.4 }}>
          <Button variant="accent" onPress={() => {}} fullWidth>Add to Bag</Button>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: colors.bgPrimary },
  scroll: { flex: 1 },

  topBar: { position: 'absolute', top: 56, left: 0, right: 0, zIndex: 10, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing[4] },
  iconBtn: { width: 40, height: 40, borderRadius: radius.full, backgroundColor: 'rgba(255,255,255,0.90)', alignItems: 'center', justifyContent: 'center', ...rnElevation.sm },

  imageScroll: { height: 420 },
  heroImage:   { height: 420 },

  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: spacing[3] },
  dot:  { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.borderDefault },
  dotActive: { backgroundColor: colors.textPrimary, width: 20 },

  body: { padding: spacing[4] },

  brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], marginBottom: spacing[3] },
  brandLogo: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.bgSecondary },
  brandName: { fontFamily: fontFamily.body, fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textPrimary },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  star:    { color: '#F59E0B', fontSize: 12 },
  rating:  { fontFamily: fontFamily.body, fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: colors.textPrimary },
  reviews: { fontFamily: fontFamily.body, fontSize: fontSize.xs, color: colors.textSecondary },
  discountBadge: { backgroundColor: colors.discountBadgeBg, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3 },
  discountText:  { fontFamily: fontFamily.body, fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: colors.textPrimary },

  productName: { fontFamily: fontFamily.heading, fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.textPrimary, marginBottom: spacing[3], lineHeight: 28 },

  priceRow: { flexDirection: 'row', alignItems: 'center', gap: spacing[3], marginBottom: spacing[5] },
  price: { fontFamily: fontFamily.heading, fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.textPrimary },
  comparePrice: { fontFamily: fontFamily.body, fontSize: fontSize.base, color: colors.textTertiary, textDecorationLine: 'line-through' },
  cashbackBadge: { backgroundColor: colors.cashbackBadgeBg, borderRadius: radius.full, paddingHorizontal: 8, paddingVertical: 2 },
  cashbackText:  { fontFamily: fontFamily.body, fontSize: fontSize.xs, fontWeight: fontWeight.semibold, color: colors.cashbackBadgeText },

  optionLabel: { fontFamily: fontFamily.body, fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textSecondary, marginBottom: spacing[2] },

  colorsRow: { flexDirection: 'row', gap: spacing[3] },
  colorDot: { width: 32, height: 32, borderRadius: radius.full },
  colorDotSelected: { borderWidth: 3, borderColor: colors.textPrimary },

  sizesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing[2] },
  sizeChip: { paddingHorizontal: spacing[4], paddingVertical: spacing[2], borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.borderDefault, backgroundColor: colors.bgSurface },
  sizeChipActive: { borderColor: colors.textPrimary, backgroundColor: colors.textPrimary },
  sizeText: { fontFamily: fontFamily.body, fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textSecondary },
  sizeTextActive: { color: '#fff' },

  qtyRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing[5], marginBottom: spacing[5] },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: spacing[4] },
  qtyBtn: { width: 36, height: 36, borderRadius: radius.full, backgroundColor: colors.bgSurface, borderWidth: 1.5, borderColor: colors.borderDefault, alignItems: 'center', justifyContent: 'center' },
  qtyBtnText: { fontSize: 20, color: colors.textPrimary, lineHeight: 24 },
  qtyValue: { fontFamily: fontFamily.heading, fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.textPrimary, minWidth: 24, textAlign: 'center' },

  description: { fontFamily: fontFamily.body, fontSize: fontSize.base, color: colors.textSecondary, lineHeight: 22, marginBottom: spacing[4] },
  stockText:   { fontFamily: fontFamily.body, fontSize: fontSize.xs, color: colors.warning, fontWeight: fontWeight.semibold },

  cta: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing[4], paddingVertical: spacing[4], backgroundColor: colors.bgSurface, borderTopWidth: 1, borderTopColor: colors.borderDefault, gap: spacing[4] },
  ctaPrice: { fontFamily: fontFamily.heading, fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.textPrimary },
  ctaSaved: { fontFamily: fontFamily.body, fontSize: fontSize.xs, color: colors.success },
});
