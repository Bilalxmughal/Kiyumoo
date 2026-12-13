import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Kiyumoo — Pakistan's Curated Marketplace',
  description: 'Discover the best Pakistani brands, all in one place.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
