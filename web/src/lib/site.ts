export const SITE = {
  name: 'Julieta J. Díaz',
  tagline: 'Servicios Inmobiliarios',
  city: 'Córdoba, Argentina',
  instagram: 'julietajdiazserv.inmobiliarios',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP || '',
  phone: process.env.NEXT_PUBLIC_PHONE || '+54 9 351 [000-0000]',
  email: process.env.NEXT_PUBLIC_EMAIL || '[correo@dominio.com]',
  matricula: process.env.NEXT_PUBLIC_MATRICULA || '[N.º]',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
};

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001').replace(/\/$/, '');

export function whatsappLink(text?: string) {
  if (!SITE.whatsapp) return '/#contacto';
  return `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

export const instagramLink = `https://instagram.com/${SITE.instagram}`;
