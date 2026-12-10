import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap section center">
      <div className="eyebrow">Error 404</div>
      <h1 className="section-title">No encontramos lo que buscabas</h1>
      <p style={{ marginTop: 16, color: 'var(--muted)' }}>La página o la propiedad ya no está disponible.</p>
      <Link className="btn btn-m" href="/propiedades" style={{ marginTop: 28 }}>Ver propiedades</Link>
    </div>
  );
}
