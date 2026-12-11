import Link from 'next/link';
import { Icon } from './Icon';
import { SITE, instagramLink, mailLink, whatsappLink } from '@/lib/site';

export function TopBar() {
  return (
    <div className="topbar">
      <div className="wrap">
        <span><Icon name="pin" size={16} color="var(--gold-l)" />{SITE.city}</span>
        <span className="group">
          <a href={whatsappLink()}><Icon name="phone" size={16} color="var(--gold-l)" />{SITE.phone}</a>
          <a href={instagramLink} target="_blank" rel="noopener noreferrer"><Icon name="ig" size={16} color="var(--gold-l)" />@{SITE.instagram}</a>
        </span>
      </div>
    </div>
  );
}

export function Header() {
  return (
    <header className="header">
      <div className="wrap">
        <Link href="/" className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="Julieta J. Díaz, Servicios Inmobiliarios" />
          <span>Servicios<br />Inmobiliarios</span>
        </Link>
        <nav className="nav" aria-label="Principal">
          <Link href="/">Inicio</Link>
          <Link href="/propiedades">Propiedades</Link>
          <Link href="/#servicios">Servicios</Link>
          <Link href="/#sobre-mi">Sobre mí</Link>
          <Link href="/#contacto">Contacto</Link>
        </nav>
        <Link className="btn btn-m" href="/#contacto">Pedí tu tasación</Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap top">
        <div style={{ flex: '1 1 300px', maxWidth: 380 }}>
          <div className="logo-box">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png" alt="Julieta J. Díaz" />
          </div>
          <p className="about-f">Alquileres, ventas, administración de propiedades, asesoramiento y tasaciones en la ciudad de Córdoba.</p>
        </div>
        <div style={{ flex: '0 1 160px' }}>
          <h4>Navegación</h4>
          <div className="col">
            <Link href="/propiedades">Propiedades</Link>
            <Link href="/#servicios">Servicios</Link>
            <Link href="/#sobre-mi">Sobre mí</Link>
            <Link href="/#contacto">Contacto</Link>
          </div>
        </div>
        <div style={{ flex: '0 1 260px' }}>
          <h4>Contacto</h4>
          <div className="col">
            <span><Icon name="pin" size={18} color="var(--gold-l)" />{SITE.city}</span>
            <a href={whatsappLink()}><Icon name="phone" size={18} color="var(--gold-l)" />{SITE.phone}</a>
            <a href={mailLink}><Icon name="mail" size={18} color="var(--gold-l)" />{SITE.email}</a>
            <a href={instagramLink} target="_blank" rel="noopener noreferrer"><Icon name="ig" size={18} color="var(--gold-l)" />@{SITE.instagram}</a>
          </div>
        </div>
      </div>
      <div className="wrap bottom">
        <span>© {new Date().getFullYear()} Julieta J. Díaz · Servicios Inmobiliarios · Matrícula {SITE.matricula}</span>
        <Link href="/admin"><Icon name="lock" size={15} color="#bfb2b9" />Acceso administración</Link>
      </div>
    </footer>
  );
}
