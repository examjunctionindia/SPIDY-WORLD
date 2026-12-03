import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Beat Verse | Your Learning Universe',
  description: 'Discover learning apps, courses and study resources in one place.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
