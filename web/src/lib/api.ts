import { API_URL } from './site';

export type Property = {
  id: number;
  title: string;
  operation: 'alquiler' | 'venta';
  type: string;
  currency: 'ARS' | 'USD';
  price: number | null;
  zone: string;
  address: string;
  bedrooms: number | null;
  bathrooms: number | null;
  parking: number | null;
  area: number | null;
  description: string;
  features: string[];
  status: 'draft' | 'published';
  featured: boolean;
  coverId: number | null;
  imageCount: number;
  images?: number[];
  createdAt: string;
};

export const imageUrl = (id: number) => `${API_URL}/api/images/${id}`;

export const TYPES = [
  { value: 'departamento', label: 'Departamento' },
  { value: 'casa', label: 'Casa' },
  { value: 'duplex', label: 'Dúplex' },
  { value: 'local', label: 'Local comercial' },
  { value: 'oficina', label: 'Oficina' },
  { value: 'terreno', label: 'Terreno' },
  { value: 'cochera', label: 'Cochera' },
];

export const typeLabel = (v: string) => TYPES.find((t) => t.value === v)?.label ?? v;
export const operationLabel = (v: string) => (v === 'venta' ? 'Venta' : 'Alquiler');

export function formatPrice(p: Pick<Property, 'price' | 'currency' | 'operation'>) {
  if (p.price === null) return 'Consultar';
  const n = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 }).format(p.price);
  const base = p.currency === 'USD' ? `USD ${n}` : `$ ${n}`;
  return p.operation === 'alquiler' ? `${base} / mes` : base;
}

// Lecturas públicas desde el servidor: si la API no responde se muestra el sitio sin propiedades.
async function get<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

export function fetchProperties(params: Record<string, string | undefined> = {}) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v) qs.set(k, v);
  return get<Property[]>(`/api/properties${qs.size ? `?${qs}` : ''}`, []);
}

export const fetchZones = () => get<string[]>('/api/zones', []);

export async function fetchProperty(id: string): Promise<Property | null> {
  try {
    const res = await fetch(`${API_URL}/api/properties/${encodeURIComponent(id)}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()) as Property;
  } catch {
    return null;
  }
}

// ---------- administración (cliente) ----------
const TOKEN_KEY = 'jdiaz_admin_token';
export const getToken = () => (typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY));
export const setToken = (t: string) => window.localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => window.localStorage.removeItem(TOKEN_KEY);

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function adminFetch<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const res = await fetch(`${API_URL}${path}`, { ...init, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) {
      clearToken();
      if (!path.includes('/auth/')) window.location.href = '/admin/login';
    }
    throw new ApiError((data as { error?: string }).error || 'Ocurrió un error', res.status);
  }
  return data as T;
}
