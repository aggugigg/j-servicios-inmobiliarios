import Link from 'next/link';
import { ContactForm } from '@/components/ContactForm';
import { Icon } from '@/components/Icon';
import { PropertyCard } from '@/components/PropertyCard';
import { SearchBox } from '@/components/SearchBox';
import { fetchProperties, fetchZones, imageUrl } from '@/lib/api';
import { SITE, instagramLink, mailLink, whatsappLink } from '@/lib/site';

export const revalidate = 60;

const SERVICES = [
  { icon: 'key', title: 'Alquileres', text: 'Te ayudamos a encontrar el inmueble ideal o al inquilino indicado, con contratos claros y seguimiento durante toda la locación.' },
  { icon: 'home', title: 'Ventas', text: 'Publicación, difusión y acompañamiento en cada etapa de la operación, hasta la firma de la escritura.' },
  { icon: 'building', title: 'Administración de propiedades', text: 'Nos ocupamos de la cobranza, el mantenimiento y el vínculo con el inquilino para que vos no tengas que hacerlo.' },
  { icon: 'compass', title: 'Asesoramiento', text: 'Orientación personalizada para comprar, vender o invertir con información real del mercado cordobés.' },
  { icon: 'scale', title: 'Tasaciones particulares y judiciales', text: 'Valuaciones fundamentadas para operaciones comerciales, sucesiones y procesos judiciales.' },
];

export default async function Home() {
  const [featured, latest, zones] = await Promise.all([
    fetchProperties({ featured: 'true' }),
    fetchProperties(),
    fetchZones(),
  ]);
  const shown = (featured.length ? featured : latest).slice(0, 6);
  const heroImage = shown.find((p) => p.coverId)?.coverId ?? null;

  return (
    <>
      <section className="hero" id="inicio">
        <div className="wrap">
          <div className="hero-text">
            <div className="eyebrow">Corredora inmobiliaria · Córdoba</div>
            <h1>Encontrá el lugar donde querés <em>vivir o invertir</em></h1>
            <p className="lead">Alquileres, ventas, administración de propiedades y tasaciones, con un trato cercano y profesional en toda la ciudad de Córdoba.</p>
            <SearchBox zones={zones} />
          </div>
          <div className="hero-art">
            <div className="hero-photo" style={heroImage ? { backgroundImage: `url(${imageUrl(heroImage)})` } : undefined} role="img" aria-label="Propiedad destacada">
              <div className="hero-badge">
                <div className="dot"><Icon name="check" size={22} color="#fff" stroke={2} /></div>
                <div><b>Tasaciones particulares y judiciales</b><small>Valuación profesional y fundamentada</small></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section band-ivory" id="servicios">
        <div className="wrap">
          <div className="center" style={{ maxWidth: 640, margin: '0 auto 52px' }}>
            <div className="eyebrow">Qué hacemos</div>
            <h2 className="section-title">Servicios pensados para cada etapa</h2>
            <p style={{ marginTop: 16, fontSize: 16, lineHeight: 1.65, color: 'var(--muted)' }}>Un acompañamiento integral, desde la primera consulta hasta que la operación está cerrada.</p>
          </div>
          <div className="grid-cards">
            {SERVICES.map((s) => (
              <div className="service" key={s.title}>
                <div className="ico"><Icon name={s.icon} size={26} color="var(--mag)" /></div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="propiedades">
        <div className="wrap">
          <div className="head-row">
            <div>
              <div className="eyebrow">Oportunidades</div>
              <h2 className="section-title">Propiedades destacadas</h2>
            </div>
            <div className="chips">
              <Link className="btn btn-m btn-sm" href="/propiedades">Todas</Link>
              <Link className="btn btn-o btn-sm" href="/propiedades?operation=alquiler">Alquiler</Link>
              <Link className="btn btn-o btn-sm" href="/propiedades?operation=venta">Venta</Link>
            </div>
          </div>
          {shown.length ? (
            <div className="grid-cards">{shown.map((p) => <PropertyCard key={p.id} p={p} />)}</div>
          ) : (
            <div className="empty">Pronto vas a encontrar acá las propiedades disponibles. Mientras tanto, escribinos y te asesoramos.</div>
          )}
          <div className="center" style={{ marginTop: 48 }}>
            <Link className="btn btn-o" href="/propiedades">Ver todas las propiedades <Icon name="arrow" size={18} /></Link>
          </div>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap">
          <div style={{ flex: '1 1 520px' }}>
            <h2>¿Cuánto vale tu propiedad?</h2>
            <p>Realizamos tasaciones particulares y judiciales con criterio profesional y conocimiento del mercado local. Contanos sobre tu inmueble y te respondemos a la brevedad.</p>
          </div>
          <Link className="btn btn-w" href="/#contacto" style={{ minHeight: 52, padding: '0 32px', fontSize: 15 }}>Solicitar tasación <Icon name="arrow" size={18} color="var(--mag-d)" /></Link>
        </div>
      </section>

      <section className="section" id="sobre-mi">
        <div className="wrap about">
          <div className="about-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/julieta.jpg" alt="Julieta J. Díaz, corredora inmobiliaria" />
          </div>
          <div className="about-text">
            <div className="eyebrow">Sobre mí</div>
            <h2 className="section-title">Julieta J. Díaz</h2>
            <div style={{ marginTop: 10, fontSize: 14, color: 'var(--muted)' }}>Corredora inmobiliaria · Matrícula {SITE.matricula}</div>
            <p className="bio">[Texto de presentación a completar por Julieta: su trayectoria, su forma de trabajar y qué la distingue.] Acompaño a mis clientes en cada operación con transparencia, dedicación y conocimiento de la ciudad de Córdoba.</p>
            <div className="checks">
              <span><Icon name="check" size={20} color="var(--mag)" stroke={2} />Trato personalizado</span>
              <span><Icon name="check" size={20} color="var(--mag)" stroke={2} />Asesoramiento profesional</span>
              <span><Icon name="check" size={20} color="var(--mag)" stroke={2} />Operaciones seguras</span>
            </div>
            <div className="btns">
              <a className="btn btn-m" href={whatsappLink('Hola Julieta, quisiera hacerte una consulta.')} target={SITE.whatsapp ? '_blank' : undefined} rel="noopener noreferrer"><Icon name="chat" size={18} color="#fff" />Escribime por WhatsApp</a>
              <Link className="btn btn-o" href="/#contacto">Contacto</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section band-ivory" id="contacto">
        <div className="wrap contact">
          <div className="contact-info">
            <div className="eyebrow">Contacto</div>
            <h2 className="section-title">Hablemos de tu próxima operación</h2>
            <p className="lead">Escribinos por el medio que prefieras o dejanos tu consulta y te respondemos a la brevedad.</p>
            <div className="contact-list">
              <a className="contact-item" href={whatsappLink()}><span className="c"><Icon name="chat" size={22} color="var(--mag)" /></span><span><small>WhatsApp</small><b>{SITE.phone}</b></span></a>
              <a className="contact-item" href={instagramLink} target="_blank" rel="noopener noreferrer"><span className="c"><Icon name="ig" size={22} color="var(--mag)" /></span><span><small>Instagram</small><b>@{SITE.instagram}</b></span></a>
              <a className="contact-item" href={mailLink}><span className="c"><Icon name="mail" size={22} color="var(--mag)" /></span><span><small>Correo</small><b>{SITE.email}</b></span></a>
              <div className="contact-item"><span className="c"><Icon name="pin" size={22} color="var(--mag)" /></span><span><small>Ubicación</small><b>{SITE.city}</b></span></div>
            </div>
          </div>
          <div className="card-form"><ContactForm /></div>
        </div>
      </section>
    </>
  );
}
