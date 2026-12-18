import type { Metadata } from 'next';
import '@hop/ui/styles.css';
import './customer.css';

export const metadata: Metadata = {
  title: 'HOP KUPAC | HOP Donesi',
  description: 'Pregled demo-ponude i korisničkog toka HOP Donesi platforme.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bs">
      <body>{children}</body>
    </html>
  );
}
