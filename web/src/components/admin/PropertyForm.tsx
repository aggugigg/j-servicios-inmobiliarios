'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import { TYPES, adminFetch, imageUrl, type Property } from '@/lib/api';

type Pending = { file: File; preview: string };

const EMPTY = {
  title: '', operation: 'alquiler', type: 'departamento', currency: 'ARS', price: '', zone: '', address: '',
  bedrooms: '', bathrooms: '', parking: '', area: '', description: '', features: '', featured: false,
};

export function PropertyForm({ id }: { id?: string }) {
  const router = useRouter();
  const [f, setF] = useState({ ...EMPTY });
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [photos, setPhotos] = useState<number[]>([]);
  const [pending, setPending] = useState<Pending[]>([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [drag, setDrag] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!id) return;
    adminFetch<Property>(`/api/admin/properties/${id}`)
      .then((p) => {
        setF({
          title: p.title, operation: p.operation, type: p.type, currency: p.currency, price: p.price === null ? '' : String(p.price),
          zone: p.zone, address: p.address, bedrooms: p.bedrooms === null ? '' : String(p.bedrooms),
          bathrooms: p.bathrooms === null ? '' : String(p.bathrooms), parking: p.parking === null ? '' : String(p.parking),
          area: p.area === null ? '' : String(p.area), description: p.description, features: p.features.join('\n'), featured: p.featured,
        });
        setStatus(p.status);
        setPhotos(p.images ?? []);
        setLoading(false);
      })
      .catch((e) => { setMsg({ kind: 'err', text: e.message }); setLoading(false); });
  }, [id]);

  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((s) => ({ ...s, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value }));

  function addFiles(list: FileList | File[]) {
    const imgs = Array.from(list).filter((x) => x.type.startsWith('image/'));
    setPending((p) => [...p, ...imgs.map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
  }

  async function save(target: 'draft' | 'published') {
    if (!f.title.trim()) { setMsg({ kind: 'err', text: 'Ingresá un título para la propiedad.' }); return; }
    setBusy(true);
    setMsg(null);
    try {
      const body = JSON.stringify({ ...f, status: target, features: f.features.split('\n').map((s) => s.trim()).filter(Boolean) });
      let pid = id;
      if (id) await adminFetch(`/api/admin/properties/${id}`, { method: 'PUT', body });
      else pid = String((await adminFetch<{ id: number }>('/api/admin/properties', { method: 'POST', body })).id);

      if (pending.length) {
        const fd = new FormData();
        pending.forEach((p) => fd.append('images', p.file));
        await adminFetch(`/api/admin/properties/${pid}/images`, { method: 'POST', body: fd });
      }
      if (!id) { router.replace(`/admin/propiedades/${pid}?guardada=1`); return; }
      const fresh = await adminFetch<Property>(`/api/admin/properties/${pid}`);
      pending.forEach((p) => URL.revokeObjectURL(p.preview));
      setPending([]);
      setPhotos(fresh.images ?? []);
      setStatus(target);
      setMsg({ kind: 'ok', text: target === 'published' ? 'Cambios guardados y propiedad publicada.' : 'Guardada como borrador.' });
    } catch (e) {
      setMsg({ kind: 'err', text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  async function removePhoto(photoId: number) {
    if (!window.confirm('¿Eliminar esta foto?')) return;
    try { await adminFetch(`/api/admin/images/${photoId}`, { method: 'DELETE' }); setPhotos((p) => p.filter((x) => x !== photoId)); }
    catch (e) { setMsg({ kind: 'err', text: (e as Error).message }); }
  }

  async function makeCover(photoId: number) {
    const order = [photoId, ...photos.filter((x) => x !== photoId)];
    setPhotos(order);
    try { await adminFetch(`/api/admin/properties/${id}/images/order`, { method: 'PUT', body: JSON.stringify({ order }) }); }
    catch (e) { setMsg({ kind: 'err', text: (e as Error).message }); }
  }

  useEffect(() => {
    if (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('guardada')) {
      setMsg({ kind: 'ok', text: 'Propiedad creada. Ya podés seguir editándola.' });
    }
  }, []);

  if (loading) return <p className="sub">Cargando…</p>;

  return (
    <>
      <div className="admin-head">
        <div>
          <Link href="/admin" style={{ fontSize: 14, color: 'var(--muted)', textDecoration: 'none' }}>← Volver al listado</Link>
          <h1 style={{ marginTop: 8 }}>{id ? 'Editar propiedad' : 'Nueva propiedad'}</h1>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button className="btn btn-o" type="button" disabled={busy} onClick={() => save('draft')}>Guardar borrador</button>
          <button className="btn btn-m" type="button" disabled={busy} onClick={() => save('published')}><Icon name="check" size={18} color="#fff" stroke={2} />{busy ? 'Guardando…' : status === 'published' ? 'Guardar y publicar' : 'Publicar'}</button>
        </div>
      </div>
      {msg && <div className={`notice ${msg.kind}`} role={msg.kind === 'err' ? 'alert' : 'status'} style={{ marginBottom: 20 }}>{msg.text}</div>}
      <form className="form-cols" onSubmit={(e) => e.preventDefault()}>
        <div className="left">
          <section className="panel">
            <h2>Información principal</h2>
            <div className="fld"><label htmlFor="ti">Título</label><input id="ti" value={f.title} onChange={set('title')} maxLength={200} placeholder="Ej.: Departamento 2 ambientes en Nueva Córdoba" /></div>
            <div className="row">
              <div className="fld"><label htmlFor="op">Operación</label><select id="op" value={f.operation} onChange={set('operation')}><option value="alquiler">Alquiler</option><option value="venta">Venta</option></select></div>
              <div className="fld"><label htmlFor="tp">Tipo</label><select id="tp" value={f.type} onChange={set('type')}>{TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
              <div className="fld" style={{ flexBasis: 120 }}><label htmlFor="mo">Moneda</label><select id="mo" value={f.currency} onChange={set('currency')}><option value="ARS">$ ARS</option><option value="USD">USD</option></select></div>
              <div className="fld"><label htmlFor="pr">Precio</label><input id="pr" type="number" min="0" inputMode="decimal" value={f.price} onChange={set('price')} placeholder="Vacío = “Consultar”" /></div>
            </div>
            <div className="row">
              <div className="fld"><label htmlFor="zo">Barrio / zona</label><input id="zo" value={f.zone} onChange={set('zone')} placeholder="Nueva Córdoba" /></div>
              <div className="fld" style={{ flex: '2 1 280px' }}><label htmlFor="di">Dirección (opcional)</label><input id="di" value={f.address} onChange={set('address')} placeholder="Calle y número" /></div>
            </div>
            <div className="fld"><label htmlFor="de">Descripción</label><textarea id="de" value={f.description} onChange={set('description')} style={{ minHeight: 180 }} placeholder="Describí la propiedad: distribución, estado, servicios, entorno…" /></div>
          </section>
          <section className="panel">
            <h2>Fotos</h2>
            <div
              className={`dropzone ${drag ? 'drag' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
            >
              <Icon name="image" size={36} color="var(--mag)" />
              <div style={{ fontWeight: 600 }}>Arrastrá las fotos acá o</div>
              <button className="btn btn-o btn-sm" type="button" onClick={() => fileInput.current?.click()}>Elegir archivos</button>
              <input ref={fileInput} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ''; }} />
              <div style={{ fontSize: 13, color: 'var(--muted)' }}>Se optimizan automáticamente. La primera foto es la portada.</div>
            </div>
            {(photos.length > 0 || pending.length > 0) && (
              <div className="photos">
                {photos.map((pid, i) => (
                  <div className="photo" key={pid}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={imageUrl(pid)} alt={`Foto ${i + 1}`} />
                    {i === 0 && <span className="cover">Portada</span>}
                    <div className="tools">
                      {i !== 0 && <button type="button" aria-label="Usar como portada" title="Usar como portada" onClick={() => makeCover(pid)}><Icon name="star" size={16} /></button>}
                      <button type="button" aria-label="Eliminar foto" title="Eliminar" onClick={() => removePhoto(pid)}><Icon name="trash" size={16} color="var(--mag-d)" /></button>
                    </div>
                  </div>
                ))}
                {pending.map((p, i) => (
                  <div className="photo" key={p.preview} style={{ outline: '2px dashed var(--gold-l)' }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.preview} alt={`Nueva foto ${i + 1}`} />
                    <span className="cover" style={{ background: 'var(--gold)' }}>Sin guardar</span>
                    <div className="tools"><button type="button" aria-label="Quitar foto" onClick={() => { URL.revokeObjectURL(p.preview); setPending((x) => x.filter((y) => y !== p)); }}><Icon name="close" size={16} /></button></div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
        <div className="right">
          <section className="panel">
            <h2>Características</h2>
            <div className="row">
              <div className="fld" style={{ flexBasis: 110 }}><label htmlFor="dm">Dormitorios</label><input id="dm" type="number" min="0" value={f.bedrooms} onChange={set('bedrooms')} /></div>
              <div className="fld" style={{ flexBasis: 110 }}><label htmlFor="ba">Baños</label><input id="ba" type="number" min="0" value={f.bathrooms} onChange={set('bathrooms')} /></div>
              <div className="fld" style={{ flexBasis: 110 }}><label htmlFor="co">Cocheras</label><input id="co" type="number" min="0" value={f.parking} onChange={set('parking')} /></div>
              <div className="fld" style={{ flexBasis: 110 }}><label htmlFor="m2">m² totales</label><input id="m2" type="number" min="0" value={f.area} onChange={set('area')} /></div>
            </div>
            <div className="fld"><label htmlFor="fe">Detalles (uno por línea)</label><textarea id="fe" value={f.features} onChange={set('features')} placeholder={'Balcón\nPatio\nAire acondicionado'} /></div>
          </section>
          <section className="panel">
            <h2>Visibilidad</h2>
            <p style={{ fontSize: 14, color: 'var(--muted)' }}>Estado actual: <b>{status === 'published' ? 'Publicada' : 'Borrador'}</b>. Los borradores no se ven en el sitio.</p>
            <label className="check"><input type="checkbox" checked={f.featured} onChange={set('featured')} />Mostrar en destacadas del inicio</label>
          </section>
        </div>
      </form>
    </>
  );
}
