import { textStyles, colors } from '@kiyumoo/tokens';
import { Text as RNText, StyleSheet } from 'react-native';
import type { TextProps as RNTextProps } from 'react-native';

type TextVariant = keyof typeof textStyles;

interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: string;
}

export function Text({ variant = 'bodyMd', color, style, ...props }: TextProps) {
  const ts = textStyles[variant];

  return (
    <RNText
      style={[
        {
          fontFamily: ts.fontFamily,
          fontSize: ts.fontSize,
          fontWeight: ts.fontWeight as any,
          lineHeight: ts.fontSize * ts.lineHeight,
          color: color ?? colors.textPrimary,
        },
        style,
      ]}
      {...props}
    />
  );
}
