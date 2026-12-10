# Julieta J. Díaz · Servicios Inmobiliarios

Sitio web de la corredora inmobiliaria Julieta J. Díaz (Córdoba, Argentina).

| Carpeta | Qué es | Dónde corre |
| --- | --- | --- |
| `web/` | Sitio público + panel de administración (Next.js) | Vercel |
| `api/` | API REST (Express + PostgreSQL) | Railway |

## Cómo funciona

- El sitio público muestra las propiedades **publicadas**, con filtros, ficha, galería y formulario de consulta.
- El panel de administración está en `/admin` (acceso solo para Julieta): alta, edición, borrado, fotos y bandeja de consultas.
- Las fotos se redimensionan y comprimen al subirlas (WebP, máx. 1800 px) y se guardan en la base de datos.
- El login usa un único usuario definido por variables de entorno (`ADMIN_USER` / `ADMIN_PASSWORD`) y devuelve un token JWT de 12 hs.

## Variables de entorno

**api/** (Railway) — ver `api/.env.example`

| Variable | Descripción |
| --- | --- |
| `DATABASE_URL` | Conexión a PostgreSQL |
| `ADMIN_USER`, `ADMIN_PASSWORD` | Credenciales del panel |
| `JWT_SECRET` | Secreto para firmar los tokens |
| `CORS_ORIGIN` | URL(s) del sitio, separadas por coma |

**web/** (Vercel) — ver `web/.env.example`

| Variable | Descripción |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | URL pública de la API |
| `NEXT_PUBLIC_SITE_URL` | URL pública del sitio (sitemap, metadatos) |
| `NEXT_PUBLIC_WHATSAPP` | WhatsApp en formato internacional, solo dígitos (ej. `5493510000000`) |
| `NEXT_PUBLIC_PHONE`, `NEXT_PUBLIC_EMAIL`, `NEXT_PUBLIC_MATRICULA` | Datos de contacto que se muestran en el sitio |

## Desarrollo local

```bash
# API (necesita un PostgreSQL local)
cd api && cp .env.example .env && npm install && npm run dev

# Web
cd web && cp .env.example .env.local && npm install && npm run dev
```
