import { ProductCard, SearchBar, SkeletonLoader } from '../../src/components';
import { colors, fontFamily, fontWeight, fontSize, spacing, radius } from '@kiyumoo/tokens';
import { useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const FILTERS = ['All', 'Women', 'Men', 'Kids', 'Beauty', 'Sale', 'New'];
const SORT_OPTIONS = ['Trending', 'Price: Low to High', 'Price: High to Low', 'Newest'];

const MOCK_PRODUCTS = [
  { id: '1',  brandName: 'Bareeze',      productName: 'Classic Lawn Suit',           price: 'PKR 4,500',  originalPrice: 'PKR 6,000',  discountLabel: '-25%', imageUrl: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400' },
  { id: '2',  brandName: 'Khaadi',       productName: 'Embroidered Kurta',           price: 'PKR 7,800',  originalPrice: 'PKR 9,500',  discountLabel: '-18%', imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4d7d?w=400' },
  { id: '3',  brandName: 'Bata',         productName: "Men's Casual Sneakers",       price: 'PKR 3,200',  imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400' },
  { id: '4',  brandName: 'Gul Ahmed',    productName: 'Summer Printed Lawn',         price: 'PKR 2,850',  originalPrice: 'PKR 3,500',  discountLabel: '-19%', imageUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400' },
  { id: '5',  brandName: 'Sana Safinaz', productName: 'Luxury Pret Dress',           price: 'PKR 12,500', originalPrice: 'PKR 15,000', discountLabel: '-17%', imageUrl: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400' },
  { id: '6',  brandName: 'J.',           productName: 'Shalwar Kameez Set',          price: 'PKR 5,200',  imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400' },
  { id: '7',  brandName: 'Limelight',    productName: 'Printed Cambric Suit',        price: 'PKR 3,800',  originalPrice: 'PKR 4,500',  discountLabel: '-16%', cashbackLabel: '5% Back', imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400' },
  { id: '8',  brandName: 'Sapphire',     productName: "Women's Formal Collection",   price: 'PKR 9,500',  imageUrl: 'https://images.unsplash.com/photo-1529139574466-a303027614b1?w=400' },
];

export default function ExploreScreen() {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [activeSort, setActiveSort] = useState('Trending');
  const [showSort, setShowSort] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);

  const toggleWishlist = (id: string) =>
    setWishlist(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const CARD_WIDTH = 170;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.root}>

        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Explore</Text>
          <Pressable onPress={() => setShowSort(!showSort)} style={styles.sortBtn}>
            <Text style={styles.sortBtnText}>↕ {activeSort}</Text>
          </Pressable>
        </View>

        {/* Sort Dropdown */}
        {showSort && (
          <View style={styles.sortMenu}>
            {SORT_OPTIONS.map(opt => (
              <Pressable
                key={opt}
                onPress={() => { setActiveSort(opt); setShowSort(false); }}
                style={[styles.sortOption, activeSort === opt && styles.sortOptionActive]}
              >
                <Text style={[styles.sortOptionText, activeSort === opt && styles.sortOptionTextActive]}>{opt}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {/* Search */}
        <View style={{ paddingHorizontal: spacing[4], marginBottom: spacing[3] }}>
          <SearchBar value={search} onChangeText={setSearch} onFilterPress={() => {}} />
        </View>

        {/* Filter Chips */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtersRow} style={{ marginBottom: spacing[4] }}>
          {FILTERS.map(f => (
            <Pressable
              key={f}
              onPress={() => setActiveFilter(f)}
              style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
            >
              <Text style={[styles.filterLabel, activeFilter === f && styles.filterLabelActive]}>{f}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* Results count */}
        <Text style={styles.resultCount}>{MOCK_PRODUCTS.length} products</Text>

        {/* Products Grid */}
        <FlatList
          data={MOCK_PRODUCTS}
          keyExtractor={item => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <ProductCard
              imageUrl={item.imageUrl}
              brandName={item.brandName}
              productName={item.productName}
              price={item.price}
              originalPrice={item.originalPrice}
              discountLabel={item.discountLabel}
              cashbackLabel={item.cashbackLabel}
              isWishlisted={wishlist.includes(item.id)}
              onWishlistToggle={() => toggleWishlist(item.id)}
              width={CARD_WIDTH}
            />
          )}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bgPrimary },
  root: { flex: 1 },

  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing[4], paddingTop: spacing[4], marginBottom: spacing[4] },
  title: { fontFamily: fontFamily.heading, fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.textPrimary },
  sortBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing[3], paddingVertical: spacing[2], backgroundColor: colors.bgSurface, borderRadius: radius.full, borderWidth: 1.5, borderColor: colors.borderDefault },
  sortBtnText: { fontFamily: fontFamily.body, fontSize: fontSize.xs, fontWeight: fontWeight.semibold, color: colors.textPrimary },

  sortMenu: { position: 'absolute', top: 80, right: spacing[4], zIndex: 100, backgroundColor: colors.bgSurface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.borderDefault, overflow: 'hidden', minWidth: 180 },
  sortOption: { paddingVertical: spacing[3], paddingHorizontal: spacing[4] },
  sortOptionActive: { backgroundColor: colors.accentMuted },
  sortOptionText: { fontFamily: fontFamily.body, fontSize: fontSize.sm, color: colors.textSecondary },
  sortOptionTextActive: { color: colors.textPrimary, fontWeight: fontWeight.semibold },

  filtersRow: { paddingHorizontal: spacing[4], gap: spacing[2] },
  filterChip: { paddingHorizontal: spacing[4], paddingVertical: spacing[2], borderRadius: radius.full, backgroundColor: colors.bgSurface, borderWidth: 1.5, borderColor: colors.borderDefault },
  filterChipActive: { backgroundColor: colors.textPrimary, borderColor: colors.textPrimary },
  filterLabel: { fontFamily: fontFamily.body, fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textSecondary },
  filterLabelActive: { color: '#fff' },

  resultCount: { fontFamily: fontFamily.body, fontSize: fontSize.xs, color: colors.textTertiary, paddingHorizontal: spacing[4], marginBottom: spacing[3] },

  list: { paddingHorizontal: spacing[4], paddingBottom: spacing[8] },
  row:  { justifyContent: 'space-between', marginBottom: spacing[3] },
});
