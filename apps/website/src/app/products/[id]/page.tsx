import { notFound } from 'next/navigation';
import { getProduct } from '@/lib/api';

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  let product;
  try {
    product = await getProduct(id);
  } catch (err: any) {
    if (err.status === 404) notFound();
    throw err;
  }

  const defaultVariant = product.product_variants.find(v => v.is_default)
    ?? product.product_variants[0];

  return (
    <main style={{ maxWidth: 900, margin: '0 auto', padding: '2rem 1rem', fontFamily: 'var(--font-manrope, sans-serif)' }}>
      <div style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap' }}>

        {/* Image */}
        <div style={{ flex: '0 0 360px' }}>
          {product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              style={{ width: '100%', borderRadius: 12, objectFit: 'cover', aspectRatio: '3/4' }}
            />
          ) : (
            <div style={{ width: '100%', aspectRatio: '3/4', background: '#f0f0f0', borderRadius: 12 }} />
          )}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 260 }}>
          <p style={{ margin: 0, fontSize: 13, color: '#888' }}>
            {product.brand.name}
            {product.brand.is_verified && ' ✓'}
            {' · '}
            {product.category.name}
          </p>
          <h1 style={{ margin: '8px 0 16px', fontSize: 26, fontWeight: 600 }}>{product.name}</h1>

          <div style={{ marginBottom: 16 }}>
            <span style={{ fontSize: 24, fontWeight: 700 }}>
              Rs. {(defaultVariant.price_pkr / 100).toLocaleString()}
            </span>
            {defaultVariant.compare_price_pkr && (
              <span style={{ marginLeft: 10, fontSize: 16, color: '#999', textDecoration: 'line-through' }}>
                Rs. {(defaultVariant.compare_price_pkr / 100).toLocaleString()}
              </span>
            )}
          </div>

          {product.brand.cashback_pct > 0 && (
            <p style={{ fontSize: 13, color: '#16a34a', marginBottom: 16 }}>
              {product.brand.cashback_pct}% cashback
            </p>
          )}

          {/* Variants */}
          {product.product_variants.length > 1 && (
            <div style={{ marginBottom: 20 }}>
              <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Variants</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {product.product_variants.map(v => (
                  <div
                    key={v.id}
                    style={{
                      border: `2px solid ${v.is_default ? '#111' : '#ddd'}`,
                      borderRadius: 8,
                      padding: '6px 12px',
                      fontSize: 13,
                    }}
                  >
                    {[v.size, v.color].filter(Boolean).join(' / ')}
                    <span style={{ display: 'block', fontSize: 11, color: '#888' }}>
                      Rs. {(v.price_pkr / 100).toLocaleString()}
                      {v.stock === 0 && ' · Out of stock'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {product.tags.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {product.tags.map(tag => (
                <span key={tag} style={{ background: '#f4f4f5', borderRadius: 20, padding: '3px 10px', fontSize: 12 }}>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
