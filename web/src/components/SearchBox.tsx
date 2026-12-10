'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Icon } from './Icon';
import { TYPES } from '@/lib/api';

export function SearchBox({ zones }: { zones: string[] }) {
  const router = useRouter();
  const [operation, setOperation] = useState<'alquiler' | 'venta'>('alquiler');

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const qs = new URLSearchParams({ operation });
    for (const k of ['type', 'zone', 'bedrooms']) {
      const v = String(d.get(k) || '');
      if (v) qs.set(k, v);
    }
    router.push(`/propiedades?${qs}`);
  }

  return (
    <form className="search" onSubmit={onSubmit}>
      <div className="tabs" role="group" aria-label="Operación">
        <button type="button" className="tab" aria-pressed={operation === 'alquiler'} onClick={() => setOperation('alquiler')}>Alquiler</button>
        <button type="button" className="tab" aria-pressed={operation === 'venta'} onClick={() => setOperation('venta')}>Venta</button>
      </div>
      <div className="row">
        <div className="fld"><label htmlFor="s-type">Tipo</label>
          <select id="s-type" name="type"><option value="">Todos</option>{TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
        <div className="fld"><label htmlFor="s-zone">Zona</label>
          <select id="s-zone" name="zone"><option value="">Todas las zonas</option>{zones.map((z) => <option key={z}>{z}</option>)}</select></div>
        <div className="fld" style={{ flexBasis: 120 }}><label htmlFor="s-beds">Dormitorios</label>
          <select id="s-beds" name="bedrooms"><option value="">Todos</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option></select></div>
      </div>
      <button className="btn btn-m btn-block" type="submit" style={{ marginTop: 18 }}><Icon name="search" size={18} color="#fff" />Buscar propiedades</button>
    </form>
  );
}
