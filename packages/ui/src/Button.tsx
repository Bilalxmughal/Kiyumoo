import { colors, radius, fontFamily, fontWeight, fontSize, duration, easing } from '@kiyumoo/tokens';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'accent' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children: ReactNode;
}

const variantStyles: Record<Variant, string> = {
  primary: `background:${colors.btnPrimaryBg};color:${colors.btnPrimaryText};border:none;`,
  accent:  `background:${colors.btnAccentBg};color:${colors.btnAccentText};border:none;`,
  outline: `background:transparent;color:${colors.textPrimary};border:1.5px solid ${colors.borderDefault};`,
  ghost:   `background:transparent;color:${colors.textPrimary};border:none;`,
  danger:  `background:${colors.error};color:#fff;border:none;`,
};

const sizeStyles: Record<Size, { padding: string; fontSize: number; height: number }> = {
  sm: { padding: '0 12px', fontSize: fontSize.sm,   height: 36 },
  md: { padding: '0 20px', fontSize: fontSize.base, height: 48 },
  lg: { padding: '0 28px', fontSize: fontSize.md,   height: 56 },
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  leftIcon,
  rightIcon,
  children,
  style,
  disabled,
  ...props
}: ButtonProps) {
  const s = sizeStyles[size];
  const isDisabled = disabled || loading;

  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: radius.full,
    fontFamily: fontFamily.body,
    fontWeight: fontWeight.semibold,
    fontSize: s.fontSize,
    height: s.height,
    padding: s.padding,
    width: fullWidth ? '100%' : undefined,
    cursor: isDisabled ? 'not-allowed' : 'pointer',
    opacity: isDisabled ? 0.5 : 1,
    transition: `all ${duration.fast}ms ${easing.easeOut}`,
    letterSpacing: 0.1,
    ...(isDisabled
      ? { background: colors.bgDisabled, color: colors.textDisabled, border: 'none' }
      : {}),
    ...(style as React.CSSProperties),
  };

  return (
    <button
      style={baseStyle}
      disabled={isDisabled}
      data-variant={variant}
      {...props}
    >
      {loading ? <span style={{ width: 16, height: 16, border: '2px solid currentColor', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite', display: 'inline-block' }} /> : leftIcon}
      {children}
      {!loading && rightIcon}
    </button>
  );
}
