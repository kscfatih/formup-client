import { NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://api.formupplus.com';

export async function GET() {
  try {
    const res = await fetch(`${API_URL}/api/sistem-ayarlari/`, {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    const data = await res.json().catch(() => null);
    const baseName = data?.app_name || 'FormUp';
    const name = baseName.endsWith('+') ? baseName : baseName + '+';
    const shortName = name.length > 12 ? name.slice(0, 11) + '+' : name;
    const pwaIconUrl = data?.pwa_icon_url || null;

    const manifest: Record<string, unknown> = {
      name: `${name} - Spor Salonu Yönetim Sistemi`,
      short_name: shortName,
      description: 'Modern spor salonu yönetim ve antrenman takip uygulaması',
      start_url: '/',
      display: 'standalone',
      background_color: '#151c29',
      theme_color: '#24ded3',
      orientation: 'portrait',
      categories: ['health', 'fitness', 'sports'],
      lang: 'tr',
      dir: 'ltr',
      icons: pwaIconUrl
        ? [
            { src: pwaIconUrl, sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
            { src: pwaIconUrl, sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
          ]
        : [
            { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
            { src: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
          ],
    };

    return NextResponse.json(manifest, {
      headers: {
        'Cache-Control': 'public, max-age=300',
        'Content-Type': 'application/manifest+json',
      },
    });
  } catch {
    const fallback = {
      name: 'FormUp+ - Spor Salonu Yönetim Sistemi',
      short_name: 'FormUp+',
      description: 'Modern spor salonu yönetim ve antrenman takip uygulaması',
      start_url: '/',
      display: 'standalone',
      background_color: '#151c29',
      theme_color: '#24ded3',
      icons: [
        { src: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
        { src: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
      ],
    };
    return NextResponse.json(fallback, {
      headers: { 'Content-Type': 'application/manifest+json' },
    });
  }
}
