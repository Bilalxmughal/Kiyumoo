/** Web box-shadow tokens */
export const shadow = {
  none: 'none',
  xs:   '0 1px 2px rgba(39,37,44,0.06)',
  sm:   '0 2px 4px rgba(39,37,44,0.08)',
  md:   '0 4px 12px rgba(39,37,44,0.10)',
  lg:   '0 8px 24px rgba(39,37,44,0.12)',
  xl:   '0 16px 40px rgba(39,37,44,0.14)',
  card: '0 2px 8px rgba(39,37,44,0.08)',
  modal:'0 24px 64px rgba(39,37,44,0.20)',
} as const;

/** React Native elevation (Android) + shadow (iOS) */
export const rnElevation = {
  none: { elevation: 0 },
  sm:   { elevation: 2,  shadowColor: '#27252C', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 2 },
  md:   { elevation: 4,  shadowColor: '#27252C', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.10, shadowRadius: 6 },
  lg:   { elevation: 8,  shadowColor: '#27252C', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12 },
  xl:   { elevation: 16, shadowColor: '#27252C', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.14, shadowRadius: 20 },
} as const;
