import { colors, radius, fontFamily, fontWeight, fontSize } from '@kiyumoo/tokens';
import type { ReactNode } from 'react';

type BadgeVariant = 'discount' | 'cashback' | 'verified' | 'pending' | 'success' | 'error' | 'neutral';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  size?: 'sm' | 'md';
}

const variantMap: Record<BadgeVariant, { bg: string; color: string }> = {
  discount: { bg: colors.discountBadgeBg,  color: colors.discountBadgeText },
  cashback: { bg: colors.cashbackBadgeBg,  color: colors.cashbackBadgeText },
  verified: { bg: colors.verifiedBadgeBg,  color: colors.verifiedBadgeText },
  pending:  { bg: '#FFF7ED',               color: '#C2410C' },
  success:  { bg: colors.successBg,        color: colors.success },
  error:    { bg: colors.errorBg,          color: colors.error },
  neutral:  { bg: colors.bgSecondary,      color: colors.textSecondary },
};

export function Badge({ variant = 'neutral', children, size = 'sm' }: BadgeProps) {
  const { bg, color } = variantMap[variant];

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        background: bg,
        color,
        borderRadius: radius.full,
        fontFamily: fontFamily.body,
        fontWeight: fontWeight.semibold,
        fontSize: size === 'sm' ? fontSize.xs : fontSize.sm,
        padding: size === 'sm' ? '2px 8px' : '4px 10px',
        lineHeight: 1.4,
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}
