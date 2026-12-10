'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminFetch } from '@/lib/api';

type Inquiry = { id: number; name: string; phone: string; email: string; reason: string; message: string; read: boolean; createdAt: string; propertyId: number | null; propertyTitle: string | null };

export default function Inquiries() {
  const [items, setItems] = useState<Inquiry[] | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(() => { adminFetch<Inquiry[]>('/api/admin/inquiries').then(setItems).catch((e) => setError(e.message)); }, []);
  useEffect(load, [load]);

  async function act(id: number, kind: 'read' | 'delete') {
    if (kind === 'delete' && !window.confirm('¿Eliminar esta consulta?')) return;
    try {
      await adminFetch(kind === 'read' ? `/api/admin/inquiries/${id}/read` : `/api/admin/inquiries/${id}`, { method: kind === 'read' ? 'PUT' : 'DELETE' });
      load();
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <>
      <div className="admin-head"><div><h1>Consultas</h1><p className="sub">Mensajes recibidos desde el formulario del sitio.</p></div></div>
      {error && <div className="notice err" role="alert" style={{ marginBottom: 16 }}>{error}</div>}
      {items === null && !error && <p className="sub">Cargando…</p>}
      {items?.length === 0 && <div className="empty">Todavía no hay consultas.</div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {items?.map((q) => (
          <article key={q.id} className={`inq ${q.read ? '' : 'unread'}`}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between' }}>
              <b>{q.name}</b>
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>{new Date(q.createdAt).toLocaleString('es-AR', { dateStyle: 'medium', timeStyle: 'short' })}</span>
            </div>
            <div className="meta">
              {q.phone && <a href={`tel:${q.phone}`}>{q.phone}</a>}
              {q.email && <a href={`mailto:${q.email}`}>{q.email}</a>}
              {q.reason && <span>{q.reason}</span>}
              {q.propertyTitle && <a href={`/propiedades/${q.propertyId}`} target="_blank" rel="noopener noreferrer">Sobre: {q.propertyTitle}</a>}
            </div>
            {q.message && <p style={{ fontSize: 15, lineHeight: 1.6, whiteSpace: 'pre-line' }}>{q.message}</p>}
            <div style={{ display: 'flex', gap: 8 }}>
              {!q.read && <button className="btn btn-o btn-sm" type="button" onClick={() => act(q.id, 'read')}>Marcar como leída</button>}
              <button className="btn btn-o btn-sm" type="button" onClick={() => act(q.id, 'delete')}>Eliminar</button>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
