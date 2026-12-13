import type { Metadata, Viewport } from 'next';
import { Nav } from '@/lib/ui';
import './globals.css';

export const metadata: Metadata = { title: 'Where to go, GTA', description: 'Find places to go around the Greater Toronto Area.' };
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA">
      <head><link href="https://fonts.googleapis.com/css2?family=Anton&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" /></head>
      <body><main>{children}</main><Nav /></body>
    </html>
  );
}
