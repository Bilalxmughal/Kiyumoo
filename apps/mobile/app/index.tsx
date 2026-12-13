import { BottomNav, ProductCard, SearchBar, SkeletonLoader } from '../src/components';
import { colors, fontFamily, fontWeight, fontSize, spacing, radius } from '@kiyumoo/tokens';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CATEGORIES = [
  { id: 'all',         label: 'All' },
  { id: 'women',       label: 'Women' },
  { id: 'men',         label: 'Men' },
  { id: 'kids',        label: 'Kids' },
  { id: 'beauty',      label: 'Beauty' },
  { id: 'accessories', label: 'Accessories' },
];

const MOCK_PRODUCTS = [
  { id: '1', brandName: 'Bareeze', productName: 'Classic Lawn Suit', price: 'PKR 4,500', originalPrice: 'PKR 6,000', discountLabel: '-25%', cashbackLabel: '3% Back', imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400' },
  { id: '2', brandName: 'Khaadi',  productName: 'Embroidered Kurta Collection', price: 'PKR 7,800', originalPrice: 'PKR 9,500', discountLabel: '-18%', imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4d7d?w=400' },
  { id: '3', brandName: 'Bata',    productName: "Men's Casual Sneakers", price: 'PKR 3,200', imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400' },
  { id: '4', brandName: 'Gul Ahmed', productName: 'Summer Printed Lawn', price: 'PKR 2,850', originalPrice: 'PKR 3,500', discountLabel: '-19%', imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400' },
];

const FEATURED_BRANDS = [
  { id: '1', name: 'Bareeze',    logo: 'https://placehold.co/60x60/F3F1EB/27252C?text=B' },
  { id: '2', name: 'Khaadi',     logo: 'https://placehold.co/60x60/F3F1EB/27252C?text=K' },
  { id: '3', name: 'Gul Ahmed',  logo: 'https://placehold.co/60x60/F3F1EB/27252C?text=G' },
  { id: '4', name: 'Sana Safinaz', logo: 'https://placehold.co/60x60/F3F1EB/27252C?text=S' },
  { id: '5', name: 'J.',         logo: 'https://placehold.co/60x60/F3F1EB/27252C?text=J' },
];

export default function HomeScreen() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeTab, setActiveTab] = useState<'home' | 'explore' | 'bag' | 'orders' | 'profile'>('home');
  const [wishlist, setWishlist] = useState<string[]>([]);

  const toggleWishlist = (id: string) => {
    setWishlist(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.root}>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Good morning 👋</Text>
              <Text style={styles.tagline}>Discover Pakistan's best brands</Text>
            </View>
            <Pressable style={styles.avatarBtn}>
              <View style={styles.avatar}>
                <Text style={{ fontSize: 18 }}>👤</Text>
              </View>
            </Pressable>
          </View>

          {/* Search */}
          <View style={{ paddingHorizontal: spacing[4], marginBottom: spacing[5] }}>
            <SearchBar value={search} onChangeText={setSearch} onFilterPress={() => {}} />
          </View>

          {/* Hero Banner */}
          <View style={styles.heroBanner}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800' }}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <View style={styles.heroOverlay}>
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>Sale up to 50% off</Text>
              </View>
              <Text style={styles.heroTitle}>Summer{'\n'}Collection</Text>
              <Pressable style={styles.heroBtn}>
                <Text style={styles.heroBtnText}>Shop Now</Text>
              </Pressable>
            </View>
          </View>

          {/* Categories */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Categories</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesRow}>
            {CATEGORIES.map(cat => (
              <Pressable
                key={cat.id}
                onPress={() => setActiveCategory(cat.id)}
                style={[styles.categoryChip, activeCategory === cat.id && styles.categoryChipActive]}
              >
                <Text style={[styles.categoryLabel, activeCategory === cat.id && styles.categoryLabelActive]}>
                  {cat.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Featured Brands */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Brands</Text>
            <Pressable><Text style={styles.seeAll}>See all</Text></Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.brandsRow}>
            {FEATURED_BRANDS.map(brand => (
              <Pressable key={brand.id} style={styles.brandCard}>
                <View style={styles.brandLogo}>
                  <Image source={{ uri: brand.logo }} style={{ width: 48, height: 48 }} resizeMode="contain" />
                </View>
                <Text style={styles.brandName} numberOfLines={1}>{brand.name}</Text>
              </Pressable>
            ))}
          </ScrollView>

          {/* Products Grid */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Trending Now</Text>
            <Pressable><Text style={styles.seeAll}>See all</Text></Pressable>
          </View>
          <View style={styles.productsGrid}>
            {MOCK_PRODUCTS.map(p => (
              <ProductCard
                key={p.id}
                imageUrl={p.imageUrl}
                brandName={p.brandName}
                productName={p.productName}
                price={p.price}
                originalPrice={p.originalPrice}
                discountLabel={p.discountLabel}
                cashbackLabel={p.cashbackLabel}
                isWishlisted={wishlist.includes(p.id)}
                onWishlistToggle={() => toggleWishlist(p.id)}
                width={170}
              />
            ))}
          </View>

          <View style={{ height: spacing[8] }} />
        </ScrollView>

        <BottomNav active={activeTab} onTabPress={setActiveTab} bagCount={2} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: colors.bgPrimary },
  root:   { flex: 1 },
  scroll: { flex: 1 },
  content: { paddingTop: spacing[4] },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing[4], marginBottom: spacing[5] },
  greeting: { fontFamily: fontFamily.body, fontSize: fontSize.sm, color: colors.textSecondary, marginBottom: 2 },
  tagline:  { fontFamily: fontFamily.heading, fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.textPrimary },
  avatarBtn: {},
  avatar: { width: 40, height: 40, borderRadius: radius.full, backgroundColor: colors.bgSurface, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.borderDefault },

  heroBanner: { marginHorizontal: spacing[4], borderRadius: radius['2xl'], overflow: 'hidden', height: 200, marginBottom: spacing[6] },
  heroImage:  { ...StyleSheet.absoluteFillObject },
  heroOverlay: { flex: 1, padding: spacing[5], justifyContent: 'flex-end', backgroundColor: 'rgba(39,37,44,0.35)' },
  heroBadge:   { backgroundColor: colors.accent, borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 3, alignSelf: 'flex-start', marginBottom: spacing[2] },
  heroBadgeText: { fontFamily: fontFamily.body, fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: colors.textPrimary },
  heroTitle: { fontFamily: fontFamily.heading, fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: '#fff', marginBottom: spacing[3] },
  heroBtn:   { backgroundColor: '#fff', borderRadius: radius.full, paddingHorizontal: 20, paddingVertical: 10, alignSelf: 'flex-start' },
  heroBtnText: { fontFamily: fontFamily.body, fontSize: fontSize.sm, fontWeight: fontWeight.bold, color: colors.textPrimary },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing[4], marginBottom: spacing[3] },
  sectionTitle:  { fontFamily: fontFamily.heading, fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.textPrimary },
  seeAll:        { fontFamily: fontFamily.body, fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textSecondary },

  categoriesRow: { paddingHorizontal: spacing[4], gap: spacing[2], paddingBottom: spacing[5] },
  categoryChip:  { paddingHorizontal: spacing[4], paddingVertical: spacing[2], borderRadius: radius.full, backgroundColor: colors.bgSurface, borderWidth: 1.5, borderColor: colors.borderDefault },
  categoryChipActive: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
  categoryLabel: { fontFamily: fontFamily.body, fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textSecondary },
  categoryLabelActive: { color: '#fff' },

  brandsRow: { paddingHorizontal: spacing[4], gap: spacing[3], paddingBottom: spacing[6] },
  brandCard: { alignItems: 'center', gap: spacing[2] },
  brandLogo: { width: 64, height: 64, borderRadius: radius.xl, backgroundColor: colors.bgSurface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.borderDefault },
  brandName: { fontFamily: fontFamily.body, fontSize: fontSize.xs, fontWeight: fontWeight.semibold, color: colors.textPrimary, maxWidth: 72, textAlign: 'center' },

  productsGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: spacing[4], gap: spacing[3], justifyContent: 'space-between' },
});
