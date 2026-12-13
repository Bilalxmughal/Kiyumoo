import { colors, radius, fontFamily, fontSize, duration, easing } from '@kiyumoo/tokens';
import type { InputHTMLAttributes, ReactNode } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Input({ label, error, hint, leftIcon, rightIcon, style, ...props }: InputProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && (
        <label style={{ fontFamily: fontFamily.body, fontSize: fontSize.sm, fontWeight: '600', color: colors.textPrimary }}>
          {label}
        </label>
      )}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        {leftIcon && (
          <span style={{ position: 'absolute', left: 14, color: colors.textSecondary, display: 'flex', alignItems: 'center' }}>
            {leftIcon}
          </span>
        )}
        <input
          style={{
            width: '100%',
            height: 48,
            border: `1.5px solid ${error ? colors.borderError : colors.borderDefault}`,
            borderRadius: radius.lg,
            fontFamily: fontFamily.body,
            fontSize: fontSize.base,
            color: colors.textPrimary,
            background: colors.bgSurface,
            padding: `0 ${rightIcon ? 44 : 16}px 0 ${leftIcon ? 44 : 16}px`,
            outline: 'none',
            transition: `border-color ${duration.fast}ms ${easing.easeOut}`,
            boxSizing: 'border-box',
            ...(style as React.CSSProperties),
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = colors.borderFocus; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = error ? colors.borderError : colors.borderDefault; }}
          {...props}
        />
        {rightIcon && (
          <span style={{ position: 'absolute', right: 14, color: colors.textSecondary, display: 'flex', alignItems: 'center' }}>
            {rightIcon}
          </span>
        )}
      </div>
      {(error || hint) && (
        <span style={{ fontFamily: fontFamily.body, fontSize: fontSize.xs, color: error ? colors.error : colors.textSecondary }}>
          {error ?? hint}
        </span>
      )}
    </div>
  );
}
