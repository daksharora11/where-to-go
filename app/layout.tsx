import type { Metadata, Viewport } from 'next';
import Link from 'next/link';
import { Nav } from '@/lib/ui';
import { DEMO } from '@/lib/demo';
import { Tour } from '@/lib/tour';
import './globals.css';

export const metadata: Metadata = { title: "What's the Vibe", description: 'Find parties, places and deals around the Greater Toronto Area.', robots: DEMO ? { index: false, follow: false } : undefined };
export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA">
      <head><link href="https://fonts.googleapis.com/css2?family=Anton&family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" /></head>
      <body><main><div className="topbar"><Link className="me" href="/search/">Search</Link><Link className="me" href="/saved/">My list</Link><Link className="me" href="/profile/">Profile</Link></div>{DEMO && <p className="demo">Demo mode: anything marked Sample is made up.</p>}{children}<p className="credit">Some places come from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener"><u>OpenStreetMap contributors</u></a>. Weather by Open-Meteo. Photos: <Link href="/credits/"><u>credits</u></Link>.</p></main><Nav /><Tour /></body>
    </html>
  );
}
