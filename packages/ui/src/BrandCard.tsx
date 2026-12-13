import { colors, radius, fontFamily, fontWeight, fontSize, shadow } from '@kiyumoo/tokens';

interface BrandCardProps {
  logoUrl: string;
  brandName: string;
  productCount?: number;
  isVerified?: boolean;
  onClick?: () => void;
}

export function BrandCard({ logoUrl, brandName, productCount, isVerified, onClick }: BrandCardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        background: colors.bgSurface,
        borderRadius: radius.xl,
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        boxShadow: shadow.card,
        cursor: onClick ? 'pointer' : undefined,
        minWidth: 110,
      }}
    >
      <div style={{
        width: 64, height: 64, borderRadius: radius.lg,
        background: colors.bgSecondary,
        overflow: 'hidden',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <img src={logoUrl} alt={brandName} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          <span style={{ fontFamily: fontFamily.body, fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>
            {brandName}
          </span>
          {isVerified && (
            <svg width="14" height="14" viewBox="0 0 24 24" fill={colors.verifiedBadgeText}>
              <path d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"/>
            </svg>
          )}
        </div>
        {productCount !== undefined && (
          <p style={{ fontFamily: fontFamily.body, fontSize: fontSize.xs, color: colors.textSecondary, margin: '2px 0 0' }}>
            {productCount} products
          </p>
        )}
      </div>
    </div>
  );
}
