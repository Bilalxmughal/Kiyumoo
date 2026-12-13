/** Base-4 spacing scale (dp / px) */
export const spacing = {
  0:   0,
  1:   4,
  2:   8,
  3:   12,
  4:   16,
  5:   20,
  6:   24,
  7:   28,
  8:   32,
  10:  40,
  12:  48,
  16:  64,
  20:  80,
  24:  96,
} as const;

export const layout = {
  screenPaddingH:  16,   // mobile horizontal padding
  screenPaddingHLg: 20,  // wide screens
  maxWidth:        1200,
  contentMaxWidth: 800,
} as const;

export const radius = {
  none: 0,
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
} as const;

export const iconSize = {
  xs:  12,
  sm:  16,
  md:  20,
  lg:  24,
  xl:  32,
} as const;

export const touchTarget = {
  ios:     44,
  android: 48,
} as const;

export const breakpoint = {
  sm:  640,
  md:  768,
  lg:  1024,
  xl:  1280,
  '2xl': 1536,
} as const;
