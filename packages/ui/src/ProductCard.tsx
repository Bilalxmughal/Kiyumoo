import { colors, radius, fontFamily, fontWeight, fontSize, shadow } from '@kiyumoo/tokens';
import type { ReactNode } from 'react';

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
  onClick?: () => void;
  size?: 'sm' | 'md';
  badge?: ReactNode;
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
  onClick,
  size = 'md',
  badge,
}: ProductCardProps) {
  const imgHeight = size === 'sm' ? 160 : 220;

  return (
    <div
      onClick={onClick}
      style={{
        background: colors.bgSurface,
        borderRadius: radius.xl,
        overflow: 'hidden',
        boxShadow: shadow.card,
        cursor: onClick ? 'pointer' : undefined,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      {/* Image */}
      <div style={{ position: 'relative', height: imgHeight, overflow: 'hidden', background: colors.bgSecondary }}>
        <img
          src={imageUrl}
          alt={productName}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
        {/* Top badges */}
        <div style={{ position: 'absolute', top: 10, left: 10, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {discountLabel && (
            <span style={{ background: colors.discountBadgeBg, color: colors.discountBadgeText, borderRadius: radius.full, fontFamily: fontFamily.body, fontWeight: fontWeight.bold, fontSize: fontSize.xs, padding: '2px 8px' }}>
              {discountLabel}
            </span>
          )}
          {cashbackLabel && (
            <span style={{ background: colors.cashbackBadgeBg, color: colors.cashbackBadgeText, borderRadius: radius.full, fontFamily: fontFamily.body, fontWeight: fontWeight.bold, fontSize: fontSize.xs, padding: '2px 8px' }}>
              {cashbackLabel}
            </span>
          )}
          {badge}
        </div>
        {/* Wishlist */}
        <button
          onClick={(e) => { e.stopPropagation(); onWishlistToggle?.(); }}
          style={{
            position: 'absolute', top: 10, right: 10,
            width: 32, height: 32,
            background: 'rgba(255,255,255,0.90)',
            border: 'none', borderRadius: radius.full,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', boxShadow: shadow.sm,
          }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={isWishlisted ? colors.error : 'none'} stroke={isWishlisted ? colors.error : colors.textSecondary} strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
      </div>

      {/* Info */}
      <div style={{ padding: '10px 12px 12px' }}>
        <p style={{ fontFamily: fontFamily.body, fontSize: fontSize.xs, color: colors.textSecondary, fontWeight: fontWeight.medium, marginBottom: 2, margin: 0 }}>
          {brandName}
        </p>
        <p style={{ fontFamily: fontFamily.body, fontSize: fontSize.sm, color: colors.textPrimary, fontWeight: fontWeight.semibold, margin: '2px 0 6px', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const }}>
          {productName}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontFamily: fontFamily.heading, fontSize: fontSize.base, fontWeight: fontWeight.bold, color: colors.priceCurrent }}>
            {price}
          </span>
          {originalPrice && (
            <span style={{ fontFamily: fontFamily.body, fontSize: fontSize.xs, color: colors.priceOriginal, textDecoration: 'line-through' }}>
              {originalPrice}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
