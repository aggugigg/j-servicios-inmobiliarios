import type { Metadata } from 'next';
import { Icon } from '@/components/Icon';
import { PropertyCard } from '@/components/PropertyCard';
import { TYPES, fetchProperties, fetchZones } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Propiedades en alquiler y venta en Córdoba',
  description: 'Departamentos, casas, locales y más en alquiler y venta en la ciudad de Córdoba.',
};

type SP = { operation?: string; type?: string; zone?: string; bedrooms?: string; q?: string };

export default async function Propiedades({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const [props, zones] = await Promise.all([fetchProperties({ ...sp }), fetchZones()]);
  const op = sp.operation === 'alquiler' || sp.operation === 'venta' ? sp.operation : '';

  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <div className="eyebrow">Propiedades</div>
          <h1>{op === 'alquiler' ? 'Propiedades en alquiler' : op === 'venta' ? 'Propiedades en venta' : 'Todas las propiedades'}</h1>
          <form className="filters" action="/propiedades">
            <div className="fld"><label htmlFor="f-op">Operación</label>
              <select id="f-op" name="operation" defaultValue={op}><option value="">Todas</option><option value="alquiler">Alquiler</option><option value="venta">Venta</option></select></div>
            <div className="fld"><label htmlFor="f-type">Tipo</label>
              <select id="f-type" name="type" defaultValue={sp.type ?? ''}><option value="">Todos</option>{TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></div>
            <div className="fld"><label htmlFor="f-zone">Zona</label>
              <select id="f-zone" name="zone" defaultValue={sp.zone ?? ''}><option value="">Todas</option>{zones.map((z) => <option key={z}>{z}</option>)}</select></div>
            <div className="fld"><label htmlFor="f-beds">Dormitorios</label>
              <select id="f-beds" name="bedrooms" defaultValue={sp.bedrooms ?? ''}><option value="">Todos</option><option value="1">1+</option><option value="2">2+</option><option value="3">3+</option></select></div>
            <button className="btn btn-m" type="submit" style={{ flex: '0 0 auto' }}><Icon name="search" size={18} color="#fff" />Buscar</button>
          </form>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="wrap">
          {props.length ? (
            <>
              <p style={{ marginBottom: 24, color: 'var(--muted)', fontSize: 14 }}>{props.length} {props.length === 1 ? 'propiedad' : 'propiedades'}</p>
              <div className="grid-cards">{props.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
            </>
          ) : (
            <div className="empty">No encontramos propiedades con esos filtros. Probá con otra búsqueda o escribinos y te ayudamos.</div>
          )}
        </div>
      </section>
    </>
  );
}
