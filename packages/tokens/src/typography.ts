export const fontFamily = {
  heading: 'SpaceGrotesk',          // Space Grotesk — headlines
  body: 'Manrope',                  // Manrope — body, UI
  mono: 'SpaceMono',                // fallback mono (OTP, codes)
} as const;

export const fontSize = {
  xs:   10,
  sm:   12,
  base: 14,
  md:   16,
  lg:   18,
  xl:   20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  '5xl': 40,
} as const;

export const fontWeight = {
  regular:   '400',
  medium:    '500',
  semibold:  '600',
  bold:      '700',
  extrabold: '800',
} as const;

export const lineHeight = {
  tight:   1.2,
  snug:    1.35,
  normal:  1.5,
  relaxed: 1.65,
} as const;

export const letterSpacing = {
  tight:   -0.5,
  normal:   0,
  wide:     0.25,
  wider:    0.5,
  widest:   1.0,
} as const;

/** Named text styles */
export const textStyles = {
  displayLg:  { fontFamily: fontFamily.heading, fontSize: fontSize['5xl'], fontWeight: fontWeight.bold,      lineHeight: lineHeight.tight  },
  displayMd:  { fontFamily: fontFamily.heading, fontSize: fontSize['4xl'], fontWeight: fontWeight.bold,      lineHeight: lineHeight.tight  },
  displaySm:  { fontFamily: fontFamily.heading, fontSize: fontSize['3xl'], fontWeight: fontWeight.bold,      lineHeight: lineHeight.tight  },
  headingLg:  { fontFamily: fontFamily.heading, fontSize: fontSize['2xl'], fontWeight: fontWeight.bold,      lineHeight: lineHeight.snug   },
  headingMd:  { fontFamily: fontFamily.heading, fontSize: fontSize.xl,     fontWeight: fontWeight.semibold,  lineHeight: lineHeight.snug   },
  headingSm:  { fontFamily: fontFamily.heading, fontSize: fontSize.lg,     fontWeight: fontWeight.semibold,  lineHeight: lineHeight.snug   },
  bodyLg:     { fontFamily: fontFamily.body,    fontSize: fontSize.md,     fontWeight: fontWeight.regular,   lineHeight: lineHeight.normal },
  bodyMd:     { fontFamily: fontFamily.body,    fontSize: fontSize.base,   fontWeight: fontWeight.regular,   lineHeight: lineHeight.normal },
  bodySm:     { fontFamily: fontFamily.body,    fontSize: fontSize.sm,     fontWeight: fontWeight.regular,   lineHeight: lineHeight.normal },
  labelLg:    { fontFamily: fontFamily.body,    fontSize: fontSize.base,   fontWeight: fontWeight.semibold,  lineHeight: lineHeight.snug   },
  labelMd:    { fontFamily: fontFamily.body,    fontSize: fontSize.sm,     fontWeight: fontWeight.semibold,  lineHeight: lineHeight.snug   },
  labelSm:    { fontFamily: fontFamily.body,    fontSize: fontSize.xs,     fontWeight: fontWeight.semibold,  lineHeight: lineHeight.snug   },
  priceLg:    { fontFamily: fontFamily.heading, fontSize: fontSize['2xl'], fontWeight: fontWeight.bold,      lineHeight: lineHeight.tight  },
  priceMd:    { fontFamily: fontFamily.heading, fontSize: fontSize.lg,     fontWeight: fontWeight.bold,      lineHeight: lineHeight.tight  },
  priceSm:    { fontFamily: fontFamily.heading, fontSize: fontSize.base,   fontWeight: fontWeight.semibold,  lineHeight: lineHeight.tight  },
} as const;
