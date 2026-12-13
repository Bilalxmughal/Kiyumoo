import { Button } from '@kiyumoo/ui';
import { Badge } from '@kiyumoo/ui';
import { Input } from '@kiyumoo/ui';
import { ProductCard } from '@kiyumoo/ui';
import { BrandCard } from '@kiyumoo/ui';
import { colors, palette } from '@kiyumoo/tokens';

export const metadata = { title: 'Design System — Kiyumoo' };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 48 }}>
      <h2 style={{ fontFamily: 'var(--font-space-grotesk)', fontSize: 20, fontWeight: 700, color: colors.textPrimary, marginBottom: 24, paddingBottom: 12, borderBottom: `1.5px solid ${colors.borderDefault}` }}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function ColorSwatch({ name, value, label }: { name: string; value: string; label?: string }) {
  const isLight = value === palette.white || value.includes('F3') || value.includes('E8');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 90 }}>
      <div style={{ width: 80, height: 80, borderRadius: 12, background: value, border: `1px solid ${colors.borderDefault}` }} />
      <div>
        <p style={{ fontSize: 11, fontWeight: 600, color: colors.textPrimary, marginBottom: 2 }}>{label ?? name}</p>
        <p style={{ fontSize: 10, color: colors.textSecondary, fontFamily: 'monospace' }}>{value}</p>
      </div>
    </div>
  );
}

export default function DesignSystemPage() {
  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: '48px 24px' }}>
      <header style={{ marginBottom: 64 }}>
        <h1 style={{ fontFamily: 'var(--font-space-grotesk)', fontSize: 40, fontWeight: 800, color: colors.textPrimary }}>
          Kiyumoo Design System
        </h1>
        <p style={{ color: colors.textSecondary, marginTop: 8, fontSize: 16 }}>Phase 02 — tokens, components, patterns</p>
      </header>

      {/* Colors */}
      <Section title="Brand Colors">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
          <ColorSwatch name="accent"      value={colors.accent}      label="Accent (#D5FF3B)" />
          <ColorSwatch name="bgPrimary"   value={colors.bgPrimary}   label="BG Primary (#F3F1EB)" />
          <ColorSwatch name="bgSurface"   value={colors.bgSurface}   label="Surface (#FFFFFF)" />
          <ColorSwatch name="textPrimary" value={colors.textPrimary} label="Text (#27252C)" />
          <ColorSwatch name="textSecondary" value={colors.textSecondary} label="Text Secondary" />
          <ColorSwatch name="error"       value={colors.error}       label="Error" />
          <ColorSwatch name="success"     value={colors.success}     label="Success" />
        </div>
      </Section>

      {/* Typography */}
      <Section title="Typography">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { label: 'Display LG — Space Grotesk Bold 40', style: { fontFamily: 'var(--font-space-grotesk)', fontSize: 40, fontWeight: 800 } },
            { label: 'Heading LG — Space Grotesk Bold 24', style: { fontFamily: 'var(--font-space-grotesk)', fontSize: 24, fontWeight: 700 } },
            { label: 'Heading MD — Space Grotesk SemiBold 20', style: { fontFamily: 'var(--font-space-grotesk)', fontSize: 20, fontWeight: 600 } },
            { label: 'Body LG — Manrope Regular 16', style: { fontFamily: 'var(--font-manrope)', fontSize: 16, fontWeight: 400 } },
            { label: 'Body MD — Manrope Regular 14', style: { fontFamily: 'var(--font-manrope)', fontSize: 14, fontWeight: 400 } },
            { label: 'Label MD — Manrope SemiBold 12', style: { fontFamily: 'var(--font-manrope)', fontSize: 12, fontWeight: 600 } },
            { label: 'Price LG — Space Grotesk Bold 24', style: { fontFamily: 'var(--font-space-grotesk)', fontSize: 24, fontWeight: 700, color: colors.priceCurrent } },
          ].map(({ label, style }) => (
            <div key={label} style={{ padding: '12px 16px', background: colors.bgSurface, borderRadius: 10, border: `1px solid ${colors.borderDefault}` }}>
              <p style={{ ...style, color: (style as any).color ?? colors.textPrimary }}>{label}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Buttons */}
      <Section title="Buttons">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <Button variant="primary">Primary</Button>
          <Button variant="accent">Accent</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" size="sm">Small</Button>
          <Button variant="primary" size="lg">Large</Button>
          <Button variant="primary" loading>Loading</Button>
          <Button variant="primary" disabled>Disabled</Button>
        </div>
      </Section>

      {/* Badges */}
      <Section title="Badges">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <Badge variant="discount">-20%</Badge>
          <Badge variant="cashback">5% Cashback</Badge>
          <Badge variant="verified">Verified Brand</Badge>
          <Badge variant="pending">Pending</Badge>
          <Badge variant="success">Delivered</Badge>
          <Badge variant="error">Cancelled</Badge>
          <Badge variant="neutral">Neutral</Badge>
        </div>
      </Section>

      {/* Input */}
      <Section title="Input Fields">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 400 }}>
          <Input label="Email address" placeholder="you@example.com" type="email" />
          <Input label="Search" placeholder="Search brands, products…" />
          <Input label="With error" placeholder="Enter value" error="This field is required" />
          <Input label="With hint" placeholder="Enter value" hint="Must be at least 8 characters" />
        </div>
      </Section>

      {/* Product Cards */}
      <Section title="Product Cards">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
          <ProductCard
            imageUrl="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400"
            brandName="Bareeze"
            productName="Classic Lawn Suit — Summer Collection"
            price="PKR 4,500"
            originalPrice="PKR 6,000"
            discountLabel="-25%"
            cashbackLabel="3% Back"
          />
          <ProductCard
            imageUrl="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400"
            brandName="Bata"
            productName="Men's Casual Sneakers"
            price="PKR 3,200"
            isWishlisted
          />
          <ProductCard
            imageUrl="https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=400"
            brandName="Khaadi"
            productName="Embroidered Kurta"
            price="PKR 7,800"
            originalPrice="PKR 9,500"
            discountLabel="-18%"
          />
        </div>
      </Section>

      {/* Brand Cards */}
      <Section title="Brand Cards">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
          <BrandCard
            logoUrl="https://placehold.co/60x60/F3F1EB/27252C?text=B"
            brandName="Bareeze"
            productCount={247}
            isVerified
          />
          <BrandCard
            logoUrl="https://placehold.co/60x60/F3F1EB/27252C?text=K"
            brandName="Khaadi"
            productCount={189}
            isVerified
          />
          <BrandCard
            logoUrl="https://placehold.co/60x60/F3F1EB/27252C?text=J"
            brandName="Junaid Jamshed"
            productCount={312}
          />
        </div>
      </Section>

      {/* Spacing */}
      <Section title="Spacing Scale">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[4, 8, 12, 16, 24, 32, 40, 48, 64].map((s) => (
            <div key={s} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ width: 32, fontSize: 11, color: colors.textSecondary, fontFamily: 'monospace' }}>{s}</span>
              <div style={{ width: s, height: 16, background: colors.accent, borderRadius: 3 }} />
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
