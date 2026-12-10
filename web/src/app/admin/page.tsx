'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';
import { adminFetch, formatPrice, imageUrl, operationLabel, type Property } from '@/lib/api';

export default function AdminList() {
  const [items, setItems] = useState<Property[] | null>(null);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [op, setOp] = useState('');

  const load = useCallback(() => {
    adminFetch<Property[]>('/api/admin/properties').then(setItems).catch((e) => setError(e.message));
  }, []);
  useEffect(load, [load]);

  async function remove(p: Property) {
    if (!window.confirm(`¿Eliminar "${p.title}"? Se borran también sus fotos y no se puede deshacer.`)) return;
    try { await adminFetch(`/api/admin/properties/${p.id}`, { method: 'DELETE' }); load(); } catch (e) { setError((e as Error).message); }
  }

  const filtered = (items ?? []).filter((p) =>
    (!op || p.operation === op) && (!q || `${p.title} ${p.zone}`.toLowerCase().includes(q.toLowerCase())));

  return (
    <>
      <div className="admin-head">
        <div><h1>Propiedades</h1><p className="sub">Cargá, editá y publicá las propiedades que se ven en el sitio.</p></div>
        <Link className="btn btn-m" href="/admin/propiedades/nueva"><Icon name="plus" size={18} color="#fff" />Nueva propiedad</Link>
      </div>
      <div className="row" style={{ marginBottom: 18 }}>
        <div className="fld" style={{ flex: '1 1 260px', maxWidth: 360 }}><label htmlFor="q" className="hp">Buscar</label><input id="q" type="search" placeholder="Buscar por título o zona" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <div className="fld" style={{ flex: '0 1 230px' }}><label htmlFor="op" className="hp">Operación</label>
          <select id="op" value={op} onChange={(e) => setOp(e.target.value)}><option value="">Todas las operaciones</option><option value="alquiler">Alquiler</option><option value="venta">Venta</option></select></div>
      </div>
      {error && <div className="notice err" role="alert" style={{ marginBottom: 16 }}>{error}</div>}
      {items === null && !error && <p className="sub">Cargando…</p>}
      {items !== null && (
        <div className="table-wrap">
          <table className="t">
            <thead><tr><th scope="col" style={{ width: '42%' }}>Propiedad</th><th scope="col" style={{ width: '14%' }}>Operación</th><th scope="col" style={{ width: '20%' }}>Precio</th><th scope="col" style={{ width: '12%' }}>Estado</th><th scope="col" style={{ width: '12%' }}><span className="hp">Acciones</span></th></tr></thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id}>
                  <td><div className="cell-prop"><div className="thumb">{p.coverId ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={imageUrl(p.coverId)} alt="" /> : <Icon name="image" size={20} color="#6b5f65" />}</div><div><b>{p.title}</b><small>{p.zone || 'Sin zona'}</small></div></div></td>
                  <td><span className={`tag ${p.operation}`}>{operationLabel(p.operation)}</span></td>
                  <td style={{ fontWeight: 600 }}>{formatPrice(p)}</td>
                  <td><span className={`pill ${p.status === 'published' ? 'on' : ''}`}>{p.status === 'published' ? 'Publicada' : 'Borrador'}</span></td>
                  <td><div className="actions">
                    <Link className="icon-btn" href={`/admin/propiedades/${p.id}`} aria-label={`Editar ${p.title}`}><Icon name="edit" size={18} color="var(--ink)" /></Link>
                    <button className="icon-btn" type="button" onClick={() => remove(p)} aria-label={`Eliminar ${p.title}`}><Icon name="trash" size={18} color="var(--mag-d)" /></button>
                  </div></td>
                </tr>
              ))}
              {!filtered.length && <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--muted)', padding: 36 }}>{items.length ? 'Ninguna propiedad coincide con la búsqueda.' : 'Todavía no cargaste propiedades. Empezá con “Nueva propiedad”.'}</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
