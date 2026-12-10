import type { Metadata, Viewport } from 'next';
import './globals.css';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'Julieta J. Díaz · Servicios Inmobiliarios en Córdoba', template: '%s · Julieta J. Díaz' },
  description: 'Alquileres, ventas, administración de propiedades, asesoramiento y tasaciones particulares y judiciales en Córdoba, Argentina.',
  openGraph: { type: 'website', locale: 'es_AR', siteName: 'Julieta J. Díaz · Servicios Inmobiliarios', images: ['/logo.png'] },
};

export const viewport: Viewport = { themeColor: '#b3135f' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-AR">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@500;600;700&display=swap" />
      </head>
      <body>{children}</body>
    </html>
  );
}
