import Link from 'next/link';
import { Icon } from './Icon';
import { formatPrice, imageUrl, operationLabel, type Property } from '@/lib/api';

export function PropertyCard({ p }: { p: Property }) {
  return (
    <Link className="pcard" href={`/propiedades/${p.id}`}>
      <div className="ph">
        {p.coverId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl(p.coverId)} alt={p.title} loading="lazy" />
        ) : (
          'Sin foto'
        )}
        <span className={`badge ${p.operation}`}>{operationLabel(p.operation)}</span>
      </div>
      <div className="body">
        <div className="price">{formatPrice(p)}</div>
        <div className="ttl">{p.title}</div>
        {p.zone && <div className="loc"><Icon name="pin" size={16} color="var(--muted)" />{p.zone}, Córdoba</div>}
        <div className="feats">
          {p.bedrooms !== null && <span><Icon name="bed" size={18} color="var(--gold)" />{p.bedrooms} dorm.</span>}
          {p.bathrooms !== null && <span><Icon name="bath" size={18} color="var(--gold)" />{p.bathrooms} {p.bathrooms === 1 ? 'baño' : 'baños'}</span>}
          {p.area !== null && <span><Icon name="area" size={18} color="var(--gold)" />{p.area} m²</span>}
        </div>
      </div>
    </Link>
  );
}
