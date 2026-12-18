import type { Metadata } from 'next';
import '@hop/ui/styles.css';

export const metadata: Metadata = {
  title: 'HOP Donesi',
  description: 'Lokalna dostava iz restorana i prodavnica.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bs">
      <body>{children}</body>
    </html>
  );
}
