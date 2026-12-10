import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ContactForm } from '@/components/ContactForm';
import { Gallery } from '@/components/Gallery';
import { Icon } from '@/components/Icon';
import { fetchProperty, formatPrice, imageUrl, operationLabel, typeLabel } from '@/lib/api';
import { SITE, whatsappLink } from '@/lib/site';

export const revalidate = 60;

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const p = await fetchProperty(id);
  if (!p) return { title: 'Propiedad no encontrada' };
  const description = p.description.slice(0, 160) || `${typeLabel(p.type)} en ${operationLabel(p.operation).toLowerCase()} en ${p.zone || 'Córdoba'}.`;
  return {
    title: p.title,
    description,
    openGraph: { title: p.title, description, images: p.coverId ? [imageUrl(p.coverId)] : undefined },
  };
}

export default async function PropertyPage({ params }: Params) {
  const { id } = await params;
  const p = await fetchProperty(id);
  if (!p) notFound();

  const facts = [
    p.bedrooms !== null && { icon: 'bed', label: p.bedrooms === 1 ? 'Dormitorio' : 'Dormitorios', value: String(p.bedrooms) },
    p.bathrooms !== null && { icon: 'bath', label: p.bathrooms === 1 ? 'Baño' : 'Baños', value: String(p.bathrooms) },
    p.area !== null && { icon: 'area', label: 'Superficie', value: `${p.area} m²` },
    p.parking !== null && p.parking > 0 && { icon: 'car', label: p.parking === 1 ? 'Cochera' : 'Cocheras', value: String(p.parking) },
  ].filter(Boolean) as { icon: string; label: string; value: string }[];

  return (
    <div className="wrap">
      <nav className="crumbs" aria-label="Ruta">
        <Link href="/">Inicio</Link><span>/</span><Link href="/propiedades">Propiedades</Link><span>/</span><span style={{ color: 'var(--ink)' }}>{p.title}</span>
      </nav>
      <div className="detail">
        <div className="detail-main">
          <div className="detail-title">
            <div>
              <span className={`badge ${p.operation}`}>{operationLabel(p.operation)}</span>
              <h1>{p.title}</h1>
              {(p.zone || p.address) && (
                <div className="loc" style={{ marginTop: 10, fontSize: 16 }}><Icon name="pin" size={18} color="var(--muted)" />{[p.address, p.zone, 'Córdoba'].filter(Boolean).join(', ')}</div>
              )}
            </div>
            <div className="detail-price">{formatPrice(p)}</div>
          </div>
          <Gallery images={p.images ?? []} title={p.title} />
          {facts.length > 0 && (
            <div className="facts">
              {facts.map((f) => (
                <div className="fact" key={f.label}><Icon name={f.icon} size={24} color="var(--mag)" /><b>{f.value}</b><small>{f.label}</small></div>
              ))}
            </div>
          )}
          {p.description && (<><h2>Descripción</h2><p className="desc">{p.description}</p></>)}
          {p.features.length > 0 && (
            <>
              <h2>Características</h2>
              <ul className="feature-list">{p.features.map((f) => <li key={f}><Icon name="check" size={18} color="var(--mag)" stroke={2} />{f}</li>)}</ul>
            </>
          )}
        </div>
        <aside className="detail-aside">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="" style={{ height: 60, width: 'auto' }} />
            <div><div style={{ font: '600 16px var(--sans)' }}>Julieta J. Díaz</div><div style={{ fontSize: 13, color: 'var(--muted)' }}>Corredora inmobiliaria</div></div>
          </div>
          <a className="btn btn-m btn-block" href={whatsappLink(`Hola Julieta, me interesa esta propiedad: ${p.title} (${SITE.url}/propiedades/${p.id})`)} target={SITE.whatsapp ? '_blank' : undefined} rel="noopener noreferrer"><Icon name="chat" size={18} color="#fff" />Consultar por WhatsApp</a>
          <div className="divider">o dejá tu consulta</div>
          <ContactForm propertyId={p.id} compact defaultMessage="Hola, me interesa esta propiedad. ¿Podemos coordinar una visita?" />
        </aside>
      </div>
    </div>
  );
}
