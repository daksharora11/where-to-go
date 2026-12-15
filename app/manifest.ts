import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';
export default function manifest(): MetadataRoute.Manifest {
  const base = process.env.BASE_PATH || '';
  return { name: 'Where to go, GTA', short_name: 'Where to go', start_url: `${base}/`, scope: `${base}/`, display: 'standalone',
    background_color: '#0E0B16', theme_color: '#0E0B16',
    icons: [192, 512].map((n) => ({ src: `${base}/icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) };
}
