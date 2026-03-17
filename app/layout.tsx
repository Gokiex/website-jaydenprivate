import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'JaydenPrivate',
  description: 'Private friends-only AMP hosting portal.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
