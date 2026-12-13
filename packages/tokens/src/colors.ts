/** Primitive palette — single source of truth */
export const palette = {
  // Brand
  lime50: '#F7FFD6',
  lime100: '#EEFF9C',
  lime200: '#E5FF70',
  lime300: '#D5FF3B',   // primary accent
  lime400: '#C4F020',
  lime500: '#A8D400',

  // Neutrals (warm)
  cream50: '#FDFCF8',
  cream100: '#F3F1EB',  // primary background
  cream200: '#E8E6E0',
  cream300: '#D4D2CC',
  cream400: '#B8B6B0',

  // Dark
  dark900: '#27252C',   // primary text
  dark800: '#3D3B42',
  dark700: '#545258',
  dark600: '#6B6771',
  dark500: '#8A8690',
  dark400: '#A9A5AF',

  // White / surfaces
  white: '#FFFFFF',
  black: '#000000',

  // Semantic
  red400: '#F87171',
  red500: '#EF4444',
  red600: '#DC2626',

  green400: '#4ADE80',
  green500: '#22C55E',
  green600: '#16A34A',

  amber400: '#FBBF24',
  amber500: '#F59E0B',
  amber600: '#D97706',

  blue400: '#60A5FA',
  blue500: '#3B82F6',
  blue600: '#2563EB',
} as const;

/** Semantic tokens — use these in components, never raw palette */
export const colors = {
  // Brand
  accent: palette.lime300,
  accentHover: palette.lime400,
  accentMuted: palette.lime50,
  accentText: palette.dark900,       // text on accent bg

  // Backgrounds
  bgPrimary: palette.cream100,
  bgSecondary: palette.cream50,
  bgSurface: palette.white,
  bgOverlay: 'rgba(39,37,44,0.48)',
  bgDisabled: palette.cream200,

  // Text
  textPrimary: palette.dark900,
  textSecondary: palette.dark600,
  textTertiary: palette.dark400,
  textDisabled: palette.dark400,
  textInverse: palette.white,
  textOnAccent: palette.dark900,

  // Border
  borderDefault: palette.cream200,
  borderFocus: palette.dark900,
  borderError: palette.red500,

  // States
  error: palette.red500,
  errorBg: '#FEF2F2',
  success: palette.green500,
  successBg: '#F0FDF4',
  warning: palette.amber500,
  warningBg: '#FFFBEB',
  info: palette.blue500,
  infoBg: '#EFF6FF',

  // Interactive
  btnPrimaryBg: palette.dark900,
  btnPrimaryText: palette.white,
  btnPrimaryHover: palette.dark800,
  btnAccentBg: palette.lime300,
  btnAccentText: palette.dark900,
  btnAccentHover: palette.lime400,
  btnGhostBg: 'transparent',
  btnGhostText: palette.dark900,
  btnDisabledBg: palette.cream200,
  btnDisabledText: palette.dark400,

  // Commerce
  priceCurrent: palette.dark900,
  priceOriginal: palette.dark400,
  discountBadgeBg: palette.lime300,
  discountBadgeText: palette.dark900,
  cashbackBadgeBg: '#E8F5E9',
  cashbackBadgeText: palette.green600,
  verifiedBadgeBg: '#EEF2FF',
  verifiedBadgeText: palette.blue600,

  // Nav
  navBg: palette.white,
  navActive: palette.dark900,
  navInactive: palette.dark400,
  navIndicator: palette.lime300,
} as const;

export type ColorToken = keyof typeof colors;
export type PaletteToken = keyof typeof palette;
