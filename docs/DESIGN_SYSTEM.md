# Kiyumoo Design System — Phase 02

## Governance
- All token values live in `packages/tokens/src/`; never hardcode colours, spacing or type values in component files.
- Web components (`packages/ui`) use inline style objects referencing token values.
- Mobile components (`apps/mobile/src/components`) use `StyleSheet.create` referencing token values.
- Changes to colour, typography or spacing require a decision recorded in `docs/DECISIONS.md`.

## Design Reference
Adapted from: `design/references/mobile-ui-reference.jpg` (dark-theme fashion app).  
Kiyumoo adaptation: light theme, cream backgrounds, lime accent, warmer neutrals.

---

## Colour Tokens — `@kiyumoo/tokens`

| Token | Value | Usage |
|---|---|---|
| `colors.accent` | `#D5FF3B` | Primary CTA background, active indicators |
| `colors.accentHover` | `#C4F020` | Hover state on accent elements |
| `colors.bgPrimary` | `#F3F1EB` | Screen/page background |
| `colors.bgSurface` | `#FFFFFF` | Cards, inputs, modals |
| `colors.textPrimary` | `#27252C` | Headings, body, labels |
| `colors.textSecondary` | `#6B6771` | Subtitles, metadata |
| `colors.textTertiary` | `#A9A5AF` | Placeholder, disabled |
| `colors.borderDefault` | `#E8E6E0` | Input borders, dividers |
| `colors.error` | `#EF4444` | Validation errors, cancel status |
| `colors.success` | `#22C55E` | Delivered, confirmed |
| `colors.discountBadgeBg` | `#D5FF3B` | Discount badges (matches accent) |
| `colors.cashbackBadgeBg` | `#E8F5E9` | Cashback badges (soft green) |
| `colors.verifiedBadgeBg` | `#EEF2FF` | Verified brand badges (soft blue) |

---

## Typography

| Font | Usage |
|---|---|
| Space Grotesk | All headings, prices, display text |
| Manrope | Body copy, labels, UI text, navigation |

### Named Text Styles (via `textStyles` export)
`displayLg` · `displayMd` · `displaySm` · `headingLg` · `headingMd` · `headingSm` · `bodyLg` · `bodyMd` · `bodySm` · `labelLg` · `labelMd` · `labelSm` · `priceLg` · `priceMd` · `priceSm`

---

## Spacing Scale
`4 · 8 · 12 · 16 · 24 · 32 · 40 · 48 · 64` dp

Screen horizontal padding: `16` dp (mobile), `20` dp (wider).

---

## Border Radius
| Token | Value |
|---|---|
| `radius.sm` | 8 |
| `radius.md` | 12 |
| `radius.lg` | 16 |
| `radius.xl` | 20 |
| `radius.full` | 9999 (pill) |

Buttons: always `radius.full`. Cards: `radius.xl`. Inputs: `radius.lg`.

---

## Packages

### `packages/tokens`
Pure TypeScript — no React dependency. Exports: `colors`, `palette`, `fontFamily`, `fontSize`, `fontWeight`, `lineHeight`, `letterSpacing`, `textStyles`, `spacing`, `layout`, `radius`, `iconSize`, `breakpoint`, `shadow`, `rnElevation`, `duration`, `easing`.

### `packages/ui`
Web React components (website + admin). Depends on `@kiyumoo/tokens` + `lucide-react`.  
Components: `Button` · `Badge` · `Input` · `ProductCard` · `BrandCard`

### `apps/mobile/src/components`
React Native components. Depends on `@kiyumoo/tokens`.  
Components: `Button` · `Text` · `ProductCard` · `BrandCard` · `BottomNav` · `SearchBar` · `SkeletonLoader` · `ProductCardSkeleton`

---

## Fonts — Setup

### Mobile (Expo)
Fonts loaded via `@expo-google-fonts/space-grotesk` + `@expo-google-fonts/manrope` + `useFonts()` in `apps/mobile/app/_layout.tsx`.

### Website (Next.js)
`Space_Grotesk` + `Manrope` loaded via `next/font/google` in `apps/website/src/app/layout.tsx`.  
CSS variables: `--font-space-grotesk`, `--font-manrope`.

---

## Component Showcase
Navigate to `/design-system` on the website app to view all components, tokens and type styles.

---

## Icon System
Use [Lucide React](https://lucide.dev) for web (`lucide-react`) and [Lucide React Native](https://lucide.dev/guide/packages/lucide-react-native) for mobile.  
Icon sizes: `xs=12 · sm=16 · md=20 · lg=24 · xl=32` (from `iconSize` token).

---

## Light Theme Only
Kiyumoo ships light theme only (Phase 02). Dark mode is deferred. No `useColorScheme` hooks required.
