'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';
import { adminFetch, getToken, setToken } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (getToken()) router.replace('/admin'); }, [router]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setError('');
    try {
      const { token } = await adminFetch<{ token: string }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ user: d.get('user'), password: d.get('password') }),
      });
      setToken(token);
      router.replace('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión');
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo.png" alt="Julieta J. Díaz, Servicios Inmobiliarios" style={{ height: 120, width: 'auto' }} />
      <div className="login-card">
        <div className="eyebrow" style={{ display: 'flex', alignItems: 'center', gap: 10 }}><Icon name="lock" size={16} color="var(--gold)" />Panel de administración</div>
        <h1 style={{ fontSize: 30, marginTop: 14 }}>Iniciar sesión</h1>
        <p style={{ marginTop: 10, fontSize: 14, lineHeight: 1.6, color: 'var(--muted)' }}>Acceso exclusivo para administrar las propiedades publicadas.</p>
        <form className="stack" style={{ marginTop: 26 }} onSubmit={onSubmit}>
          <div className="fld"><label htmlFor="user">Usuario</label><input id="user" name="user" autoComplete="username" required autoFocus /></div>
          <div className="fld"><label htmlFor="password">Contraseña</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
          {error && <div className="notice err" role="alert">{error}</div>}
          <button className="btn btn-m btn-block" type="submit" disabled={busy} style={{ minHeight: 50 }}>{busy ? 'Ingresando…' : 'Ingresar'}</button>
        </form>
      </div>
      <Link href="/" style={{ fontSize: 14, color: 'var(--muted)', textDecoration: 'none' }}>← Volver al sitio</Link>
    </div>
  );
}
