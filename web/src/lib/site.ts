export const SITE = {
  name: 'Julieta J. Díaz',
  tagline: 'Servicios Inmobiliarios',
  city: 'Córdoba, Argentina',
  instagram: 'julietajdiazserv.inmobiliarios',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || '5493516842955',
  phone: process.env.NEXT_PUBLIC_PHONE || '+54 9 351 684-2955',
  email: process.env.NEXT_PUBLIC_EMAIL || 'julietadiaz@hotmail.com',
  matricula: process.env.NEXT_PUBLIC_MATRICULA || '6936',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
};

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/$/, '');

export function whatsappLink(text?: string) {
  if (!SITE.whatsapp) return '/#contacto';
  return `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export const mailLink = `mailto:${SITE.email}`;

export const instagramLink = `https://instagram.com/${SITE.instagram}`;
