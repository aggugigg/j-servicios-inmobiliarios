'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from '../Icon';
import { clearToken, getToken } from '@/lib/api';

export function AdminGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const isLogin = pathname === '/admin/login';

  useEffect(() => {
    if (isLogin) { setReady(true); return; }
    if (!getToken()) { router.replace('/admin/login'); return; }
    setReady(true);
  }, [isLogin, router]);

  if (isLogin) return <>{children}</>;
  if (!ready) return null;

  const link = (href: string, label: string, icon: string, active: boolean) => (
    <Link href={href} aria-current={active ? 'page' : undefined}><Icon name={icon} size={20} color={active ? 'var(--gold-l)' : '#cfc3c9'} />{label}</Link>
  );

  return (
    <div className="admin">
      <aside>
        <div className="logo-box">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/logo.png" alt="Julieta J. Díaz" /></div>
        <nav aria-label="Administración">
          {link('/admin', 'Propiedades', 'building', pathname === '/admin' || (pathname.startsWith('/admin/propiedades') && !pathname.endsWith('/nueva')))}
          {link('/admin/propiedades/nueva', 'Nueva propiedad', 'plus', pathname.endsWith('/nueva'))}
          {link('/admin/consultas', 'Consultas', 'inbox', pathname.startsWith('/admin/consultas'))}
          <a href="/" target="_blank" rel="noopener noreferrer"><Icon name="eye" size={20} color="#cfc3c9" />Ver el sitio</a>
        </nav>
        <button className="out" type="button" onClick={() => { clearToken(); router.replace('/admin/login'); }}>
          <Icon name="logout" size={20} color="#cfc3c9" />Cerrar sesión
        </button>
      </aside>
      <main>{children}</main>
    </div>
  );
}
